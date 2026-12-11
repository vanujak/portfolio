export default function manifest() {
  return {
    name: "Vanuja Karunaratne | Portfolio",
    short_name: "Vanuja",
    description:
      "Computer Engineering undergraduate & DevOps engineer building automated cloud infrastructure, CI/CD pipelines, and MLOps workflows.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
