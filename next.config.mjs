import os from 'os';

// Collect local network IPv4 addresses so mobile devices on the same Wi-Fi can load Next.js 16 dev assets
const localOrigins = ['localhost', '127.0.0.1'];
const interfaces = os.networkInterfaces();
for (const name of Object.keys(interfaces)) {
  for (const net of interfaces[name] || []) {
    if (net.family === 'IPv4' && !net.internal) {
      localOrigins.push(net.address);
    }
  }
}

const isDev = process.env.NODE_ENV === "development";

let extraConnectOrigin = "";
if (process.env.NEXT_PUBLIC_API_URL) {
  try {
    extraConnectOrigin = ` ${new URL(process.env.NEXT_PUBLIC_API_URL).origin}`;
  } catch {
    // Relative path or invalid URL; covered by 'self'
  }
}

function buildCsp({ allowPdfObjects = false } = {}) {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https://images.credly.com https://avatars.githubusercontent.com https://github.com",
    "font-src 'self' data:",
    `connect-src 'self'${extraConnectOrigin}${isDev ? " ws: wss:" : ""}`,
    `object-src ${allowPdfObjects ? "'self'" : "'none'"}`,
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${allowPdfObjects ? "'self'" : "'none'"}`,
  ];

  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

const baseSecurityHeaders = [
  {
    key: "Content-Security-Policy",
    value: buildCsp(),
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  ...(!isDev
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: localOrigins,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.credly.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'github.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: baseSecurityHeaders,
      },
      {
        // Allow Chromium's built-in PDF viewer to render static PDFs directly
        source: '/:path*.pdf',
        headers: [
          {
            key: "Content-Security-Policy",
            value: buildCsp({ allowPdfObjects: true }),
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
