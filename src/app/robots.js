export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: "https://vanuja.com/sitemap.xml",
    host: "https://vanuja.com",
  };
}
