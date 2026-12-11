import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { SITE } from "@/data/portfolio";
import {
  checkRateLimit,
  getClientIp,
  getRateLimitHeaders,
} from "@/lib/rateLimit";

const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MIN_FORM_FILL_MS = 2000; // 2 seconds
const MIN_VALID_TIMESTAMP_MS = 1_700_000_000_000; // Nov 2023 lower bound

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 254;
const MESSAGE_MIN_LENGTH = 10;
const MESSAGE_MAX_LENGTH = 2000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CRLF_REGEX = /[\r\n]/;
const URL_LIKE_REGEX = /(https?:\/\/|www\.)/i;

const DEFAULT_ALLOWED_ORIGINS = [
  "https://vanuja.me",
  "https://www.vanuja.me",
  "https://vanuja.com",
  "https://www.vanuja.com",
];

const SITE_HOST = new URL(SITE.url).host;

function getAllowedOrigins() {
  const origins = new Set(DEFAULT_ALLOWED_ORIGINS);
  const envOrigins = [
    process.env.NEXT_PUBLIC_SITE_URL,
    ...(process.env.ALLOWED_ORIGINS?.split(",") || []),
  ];

  for (const raw of envOrigins) {
    const trimmed = raw?.trim();
    if (!trimmed) continue;
    try {
      origins.add(new URL(trimmed).origin);
    } catch {
      // Ignore malformed env origin entries
    }
  }

  return origins;
}

function isAllowedOrigin(request, originHeader) {
  if (!originHeader) return true;

  let originUrl;
  try {
    originUrl = new URL(originHeader);
  } catch {
    return false;
  }

  if (getAllowedOrigins().has(originUrl.origin)) {
    return true;
  }

  // Allow same-origin requests (covers Vercel previews and LAN mobile dev testing)
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const host = (forwardedHost || request.headers.get("host") || "")
    .trim()
    .toLowerCase();

  if (host && originUrl.host.toLowerCase() === host) {
    if (process.env.NODE_ENV !== "production") {
      return originUrl.protocol === "http:" || originUrl.protocol === "https:";
    }
    const isLocalhost =
      originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1";
    return originUrl.protocol === "https:" || isLocalhost;
  }

  return false;
}

function buildCorsHeaders(originHeader, originAllowed) {
  const headers = {
    Vary: "Origin",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Expose-Headers":
      "Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset",
  };

  if (originHeader && originAllowed) {
    headers["Access-Control-Allow-Origin"] = originHeader;
  }

  return headers;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatRetryDuration(seconds) {
  if (seconds < 60) {
    return `${seconds} second${seconds === 1 ? "" : "s"}`;
  }
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

function getAutoReplyTemplate(safeGreetingName) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body style="margin:0;padding:24px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;line-height:1.6;">
<div style="max-width:560px;margin:0 auto;">
<p style="margin:0 0 16px;">Hi ${safeGreetingName},</p>
<p style="margin:0 0 16px;">Thanks for reaching out through my website. I have received your message and will review it and get back to you as soon as I can.</p>
<p style="margin:0 0 16px;">If you want to add anything else, feel free to reply directly to this email. If you didn&rsquo;t submit this inquiry, you can safely ignore this message.</p>
<p style="margin:0;">Best regards,<br><strong>Vanuja Karunaratne</strong><br><a href="${SITE.url}" style="color:#4f46e5;text-decoration:none;">${SITE_HOST}</a></p>
</div>
</body>
</html>`;
}

export async function OPTIONS(request) {
  const origin = request.headers.get("origin");
  const allowed = isAllowedOrigin(request, origin);

  if (origin && !allowed) {
    return new Response(null, {
      status: 403,
      headers: { Vary: "Origin" },
    });
  }

  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(origin, allowed),
  });
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  const originAllowed = isAllowedOrigin(request, origin);

  if (origin && !originAllowed) {
    console.warn(`Blocked cross-origin contact request from: ${origin}`);
    return NextResponse.json(
      { error: "Origin not allowed." },
      { status: 403, headers: { Vary: "Origin", "Cache-Control": "no-store" } },
    );
  }

  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp, {
    limit: RATE_LIMIT_MAX,
    windowMs: RATE_LIMIT_WINDOW_MS,
  });
  const responseHeaders = {
    ...buildCorsHeaders(origin, originAllowed),
    ...getRateLimitHeaders(rateLimit),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many messages sent. Please wait ${formatRetryDuration(rateLimit.retryAfter)} before trying again.`,
        retryAfter: rateLimit.retryAfter,
      },
      { status: 429, headers: responseHeaders },
    );
  }

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400, headers: responseHeaders },
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400, headers: responseHeaders },
      );
    }

    const { website, formLoadedAt } = body;

    // Anti-bot check 1: Hidden honeypot field filled
    if (typeof website === "string" && website.trim().length > 0) {
      console.warn(`Blocked contact submission via honeypot from IP: ${clientIp}`);
      return NextResponse.json(
        { success: true },
        { status: 200, headers: responseHeaders },
      );
    }

    // Anti-bot check 2: Require a valid form load timestamp and reject unrealistically fast submits (< 2s)
    const loadedAtMs = Number(formLoadedAt);
    if (
      formLoadedAt === undefined ||
      formLoadedAt === null ||
      formLoadedAt === "" ||
      !Number.isFinite(loadedAtMs) ||
      loadedAtMs < MIN_VALID_TIMESTAMP_MS
    ) {
      console.warn(
        `Blocked contact submission with missing/invalid form timestamp from IP: ${clientIp}`,
      );
      return NextResponse.json(
        {
          error:
            "Invalid form submission. Please refresh the page and try again.",
        },
        { status: 400, headers: responseHeaders },
      );
    }

    if (Date.now() - loadedAtMs < MIN_FORM_FILL_MS) {
      console.warn(`Blocked fast contact submission from IP: ${clientIp}`);
      return NextResponse.json(
        { success: true },
        { status: 200, headers: responseHeaders },
      );
    }

    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    const rawMessage =
      typeof body.message === "string" ? body.message.trim() : "";

    // Strict input validation
    if (!rawName || !rawEmail || !rawMessage) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400, headers: responseHeaders },
      );
    }

    if (
      rawName.length < NAME_MIN_LENGTH ||
      rawName.length > NAME_MAX_LENGTH ||
      CRLF_REGEX.test(rawName)
    ) {
      return NextResponse.json(
        {
          error: `Name must be between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH} characters.`,
        },
        { status: 400, headers: responseHeaders },
      );
    }

    if (
      rawEmail.length > EMAIL_MAX_LENGTH ||
      CRLF_REGEX.test(rawEmail) ||
      !EMAIL_REGEX.test(rawEmail)
    ) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400, headers: responseHeaders },
      );
    }

    if (
      rawMessage.length < MESSAGE_MIN_LENGTH ||
      rawMessage.length > MESSAGE_MAX_LENGTH
    ) {
      return NextResponse.json(
        {
          error: `Message must be between ${MESSAGE_MIN_LENGTH} and ${MESSAGE_MAX_LENGTH} characters.`,
        },
        { status: 400, headers: responseHeaders },
      );
    }

    const icloudUser = process.env.ICLOUD_USER?.trim();
    const icloudAppPassword = process.env.ICLOUD_APP_PASSWORD?.trim();
    const fromEmail = process.env.FROM_EMAIL?.trim();

    if (!icloudUser || !icloudAppPassword || !fromEmail) {
      console.error(
        "Missing ICLOUD_USER, ICLOUD_APP_PASSWORD, or FROM_EMAIL env variables.",
      );
      return NextResponse.json(
        { error: "Email service is currently misconfigured." },
        { status: 500, headers: responseHeaders },
      );
    }

    // Escape user-provided fields before interpolating into HTML email templates
    const safeName = escapeHtml(rawName);
    const safeEmail = escapeHtml(rawEmail);
    const safeMessageHtml = escapeHtml(rawMessage).replace(/\r?\n/g, "<br>");
    const greetingName = URL_LIKE_REGEX.test(rawName) ? "there" : rawName;
    const safeGreetingName = escapeHtml(greetingName);

    // Create iCloud+ SMTP Transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.mail.me.com",
      port: 587,
      secure: false, // Upgrades to TLS via STARTTLS
      requireTLS: true,
      auth: {
        user: icloudUser,
        pass: icloudAppPassword,
      },
    });

    const destinationEmail =
      process.env.NOTIFICATION_EMAIL?.trim() || fromEmail;

    try {
      // 1. Send notification to the portfolio owner (critical)
      await transporter.sendMail({
        from: `"Portfolio Contact Form" <${fromEmail}>`,
        to: destinationEmail,
        subject: `New Portfolio Message from ${rawName}`,
        replyTo: rawEmail,
        text: `You received a new message from your portfolio contact form:\n\nName: ${rawName}\nEmail: ${rawEmail}\nMessage: ${rawMessage}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #1e1b4b; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 0;">New Contact Form Submission</h2>
            <p style="font-size: 15px;"><strong>Name:</strong> ${safeName}</p>
            <p style="font-size: 15px;"><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
            <p style="font-size: 15px; margin-bottom: 5px;"><strong>Message:</strong></p>
            <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; font-size: 14px; line-height: 1.6; color: #334155; font-style: italic; border-left: 4px solid #6366f1;">
              ${safeMessageHtml}
            </div>
          </div>
        `,
      });

      // 2. Send generic auto-reply to the visitor (best-effort, no user message echo to prevent backscatter)
      const visitorSubject = "Thanks for reaching out";
      const visitorText = [
        `Hi ${greetingName},`,
        "",
        "Thanks for reaching out through my website. I have received your message and will review it and get back to you as soon as I can.",
        "",
        "If you want to add anything else, feel free to reply directly to this email. If you didn't submit this inquiry, you can safely ignore this message.",
        "",
        "Best regards,",
        "Vanuja Karunaratne",
        SITE.url,
      ].join("\n");

      try {
        await transporter.sendMail({
          from: `"Vanuja Karunaratne" <${fromEmail}>`,
          to: rawEmail,
          replyTo: fromEmail,
          subject: visitorSubject,
          text: visitorText,
          html: getAutoReplyTemplate(safeGreetingName),
        });
      } catch (autoReplyError) {
        console.warn(
          "Contact auto-reply failed (admin email succeeded):",
          autoReplyError?.message || autoReplyError,
        );
      }
    } finally {
      transporter.close();
    }

    return NextResponse.json(
      { success: true },
      { status: 200, headers: responseHeaders },
    );
  } catch (error) {
    console.error("Error sending emails:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500, headers: responseHeaders },
    );
  }
}
