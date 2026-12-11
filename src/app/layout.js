import { Geist, Geist_Mono } from "next/font/google";
import { PROFILE, SITE, SOCIAL_LINKS } from "@/data/portfolio";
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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((t!=="light")&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");else document.documentElement.classList.remove("dark")}catch(e){}})()`;

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: PROFILE.name,
      url: SITE.url,
      image: `${SITE.url}/profile.webp`,
      jobTitle: PROFILE.jobTitle,
      description: SITE.description,
      email: `mailto:${PROFILE.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: PROFILE.city,
        addressCountry: PROFILE.countryCode,
      },
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: PROFILE.university,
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
        "Microsoft Azure",
        "Next.js",
        "Node.js",
        "TypeScript",
      ],
      sameAs: [
        SOCIAL_LINKS.github,
        SOCIAL_LINKS.linkedin,
        SOCIAL_LINKS.twitter,
        SOCIAL_LINKS.instagram,
        SOCIAL_LINKS.leetcode,
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.siteName,
      description: SITE.description,
      author: {
        "@id": `${SITE.url}/#person`,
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
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.name,
    template: `%s | ${PROFILE.name}`,
  },
  description: SITE.description,
  authors: [{ name: PROFILE.name, url: SITE.url }],
  creator: PROFILE.name,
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
    title: SITE.name,
    description: SITE.description,
    url: "/",
    siteName: SITE.siteName,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${PROFILE.name} Portfolio Preview Card`,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.name,
    description: SITE.description,
    creator: SITE.twitterCreator,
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
