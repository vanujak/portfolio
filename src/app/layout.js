import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const SITE_URL = "https://vanuja.com";
const SITE_DESCRIPTION =
  "Computer Engineering undergraduate & DevOps engineer building automated cloud infrastructure, CI/CD pipelines, MLOps workflows, and full-stack applications.";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((t!=="light")&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");else document.documentElement.classList.remove("dark")}catch(e){}})()`;

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Vanuja Karunaratne",
      url: SITE_URL,
      image: `${SITE_URL}/profile.webp`,
      jobTitle: "DevOps & Cloud Engineer",
      description: SITE_DESCRIPTION,
      email: "mailto:hello@vanuja.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ratnapura",
        addressCountry: "LK",
      },
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "University of Ruhuna",
      },
      knowsAbout: [
        "DevOps",
        "Cloud Infrastructure",
        "CI/CD",
        "MLOps",
        "Docker",
        "Terraform",
        "Ansible",
        "Jenkins",
        "AWS",
        "Next.js",
        "Node.js",
      ],
      sameAs: [
        "https://github.com/vanujak",
        "https://linkedin.com/in/vanujak",
        "https://twitter.com/vanuja__",
        "https://instagram.com/vanuja___",
        "https://leetcode.com/u/vanujak/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Vanuja Karunaratne Portfolio",
      description: SITE_DESCRIPTION,
      author: {
        "@id": `${SITE_URL}/#person`,
      },
    },
  ],
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  colorScheme: "light dark",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vanuja Karunaratne | Portfolio",
    template: "%s | Vanuja Karunaratne",
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: "Vanuja Karunaratne", url: SITE_URL }],
  creator: "Vanuja Karunaratne",
  keywords: [
    "Vanuja Karunaratne",
    "Vanuja",
    "Karunaratne",
    "DevOps Engineer",
    "DevOps Intern",
    "Cloud Automation",
    "MLOps",
    "Software Engineer",
    "University of Ruhuna",
    "SLT-MOBITEL PLC",
    "EasyCase",
    "ScaleLab",
    "Sri Lanka",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Vanuja Karunaratne | Portfolio",
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "Vanuja Karunaratne Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Vanuja Karunaratne Portfolio Preview Card",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vanuja Karunaratne | Portfolio",
    description: SITE_DESCRIPTION,
    creator: "@vanuja__",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: THEME_INIT_SCRIPT,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
