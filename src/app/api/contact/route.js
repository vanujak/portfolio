import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  checkRateLimit,
  getClientIp,
  getRateLimitHeaders,
} from "@/lib/rateLimit";

const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MIN_FORM_FILL_MS = 2000; // 2 seconds

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 254;
const MESSAGE_MIN_LENGTH = 10;
const MESSAGE_MAX_LENGTH = 2000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CRLF_REGEX = /[\r\n]/;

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

function getAutoReplyTemplate(safeName, safeMessageHtml, safeSubject) {
  const currentYear = new Date().getFullYear();
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Thank You for Reaching Out</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 10px;">
          <tr>
            <td align="center">
              <!-- Main Email Container -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); border: 1px solid #e2e8f0;">
                
                <!-- Premium Gradient Header Accent -->
                <tr>
                  <td style="background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); height: 6px;"></td>
                </tr>

                <!-- Content Area -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <!-- Brand/Header (Displays Email Subject) -->
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 30px;">
                      <tr>
                        <td>
                          <span style="font-size: 18px; font-weight: 700; color: #1e1b4b;">${safeSubject}</span>
                        </td>
                      </tr>
                    </table>

                    <!-- Greeting & Main Message -->
                    <h1 style="font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0; line-height: 1.25;">Hi ${safeName},</h1>
                    <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">
                      Thanks for reaching out! I have received your message through my portfolio contact form. I will review it and get back to you as soon as possible.
                    </p>

                    <!-- User Message Quote Block -->
                    ${
                      safeMessageHtml
                        ? `
                      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; border-radius: 8px; border-left: 4px solid #6366f1; margin-bottom: 28px;">
                        <tr>
                          <td style="padding: 16px 20px;">
                            <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; display: block; margin-bottom: 6px;">Your Message:</span>
                            <p style="font-size: 14px; line-height: 1.5; color: #334155; margin: 0; font-style: italic;">"${safeMessageHtml}"</p>
                          </td>
                        </tr>
                      </table>
                    `
                        : ""
                    }

                    <!-- Signature -->
                    <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 4px 0;">Best regards,</p>
                    <p style="font-size: 15px; font-weight: 700; color: #1e1b4b; margin: 0;">Vanuja Karunaratne</p>
                  </td>
                </tr>

                <!-- Footer Section -->
                <tr>
                  <td style="background-color: #f8fafc; border-top: 1px solid #f1f5f9; padding: 30px; text-align: center;">
                    <!-- Social Links (X renamed, Instagram removed) -->
                    <p style="margin: 0 0 12px 0; font-size: 13px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Let's connect</p>
                    <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto 20px auto;">
                      <tr>
                        <td style="padding: 0 8px;">
                          <a href="https://github.com/vanujak" style="font-size: 13px; color: #6366f1; text-decoration: none; font-weight: 600;">GitHub</a>
                        </td>
                        <td style="padding: 0 4px; color: #cbd5e1;">&bull;</td>
                        <td style="padding: 0 8px;">
                          <a href="https://linkedin.com/in/vanujak" style="font-size: 13px; color: #6366f1; text-decoration: none; font-weight: 600;">LinkedIn</a>
                        </td>
                        <td style="padding: 0 4px; color: #cbd5e1;">&bull;</td>
                        <td style="padding: 0 8px;">
                          <a href="https://twitter.com/vanuja__" style="font-size: 13px; color: #6366f1; text-decoration: none; font-weight: 600;">X</a>
                        </td>
                      </tr>
                    </table>

                    <!-- Copyright / Note -->
                    <p style="font-size: 12px; color: #94a3b8; margin: 0; line-height: 1.5;">
                      &copy; ${currentYear} Vanuja Karunaratne. All rights reserved.<br>
                      Sent automatically via portfolio contact form.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Expose-Headers":
    "Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset",
};

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp, {
    limit: RATE_LIMIT_MAX,
    windowMs: RATE_LIMIT_WINDOW_MS,
  });
  const responseHeaders = {
    ...corsHeaders,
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

    // Anti-bot check 2: Form submitted unrealistically fast (< 2 seconds)
    if (formLoadedAt !== undefined && formLoadedAt !== null) {
      const loadedAtMs = Number(formLoadedAt);
      if (
        Number.isFinite(loadedAtMs) &&
        loadedAtMs > 0 &&
        Date.now() - loadedAtMs < MIN_FORM_FILL_MS
      ) {
        console.warn(`Blocked fast contact submission from IP: ${clientIp}`);
        return NextResponse.json(
          { success: true },
          { status: 200, headers: responseHeaders },
        );
      }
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

    // 1. Send notification to the portfolio owner
    const adminMailPromise = transporter.sendMail({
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

    // 2. Send auto-reply to the visitor
    const visitorSubject = "Thank you for reaching out!";
    const visitorMailPromise = transporter.sendMail({
      from: `"Vanuja Karunaratne" <${fromEmail}>`,
      to: rawEmail,
      subject: visitorSubject,
      text: `Hi ${rawName},\n\nThanks for reaching out! I've received your message and will get back to you soon.\n\nBest regards,\nVanuja Karunaratne`,
      html: getAutoReplyTemplate(
        safeName,
        safeMessageHtml,
        escapeHtml(visitorSubject),
      ),
    });

    // Send both concurrently
    await Promise.all([adminMailPromise, visitorMailPromise]);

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
