import { Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ScrollToTop from "@/components/ScrollToTop";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Certificates from "@/components/Certificates";
import CodingStats from "@/components/CodingStats";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { getGithubStats } from "@/lib/github";
import { getLeetcodeStats } from "@/lib/leetcode";

export const revalidate = 300;

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

function formatLastUpdated(isoDate) {
  const parsed = isoDate ? new Date(isoDate) : new Date();
  const validDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return validDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function CodingStatsSection() {
  const [githubBuildData, leetcodeBuildData] = await Promise.all([
    getGithubStats(),
    getLeetcodeStats(),
  ]);

  return (
    <CodingStats
      githubBuildData={githubBuildData}
      leetcodeBuildData={leetcodeBuildData}
    />
  );
}

async function FooterLastUpdated() {
  const githubBuildData = await getGithubStats();
  return <>{formatLastUpdated(githubBuildData?.portfolioLastUpdated)}</>;
}

function CodingStatsSkeleton() {
  return (
    <section
      id="coding-stats"
      className="cv-auto py-5 sm:py-14 lg:py-16 bg-transparent"
      aria-busy="true"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-3.5 sm:mb-10">
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
            Metrics
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mt-1 sm:mt-1.5">
            Coding Activity &amp; Stats
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 sm:mt-2 text-sm sm:text-base">
            Live developer metrics fetched dynamically from my public GitHub and
            LeetCode profiles.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6 items-stretch">
          <div className="h-[340px] sm:h-[380px] rounded-2xl bg-background-secondary/50 border border-zinc-200/70 dark:border-zinc-800/70 animate-pulse" />
          <div className="hidden lg:block h-[380px] rounded-2xl bg-background-secondary/50 border border-zinc-200/70 dark:border-zinc-800/70 animate-pulse" />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen text-foreground selection:bg-indigo-500 selection:text-white relative overflow-hidden isolate">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
      >
        Skip to main content
      </a>

      {/* Global subtle structural dot grid */}
      <div className="absolute inset-0 -z-20 bg-dot-grid pointer-events-none" />

      {/* Navigation bar */}
      <Header />

      {/* Main sections */}
      <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Certificates />
        <Suspense fallback={<CodingStatsSkeleton />}>
          <CodingStatsSection />
        </Suspense>
        <Skills />
        <Contact />
      </main>

      {/* Footer */}
      <Footer
        lastUpdatedSlot={
          <Suspense fallback="Recently">
            <FooterLastUpdated />
          </Suspense>
        }
      />

      {/* Scroll to Top Trigger */}
      <ScrollToTop />
    </div>
  );
}
