import Image from "next/image";
import profileImg from "../../public/profile.webp";
import { AboutBioCollapse, AboutStats } from "./AboutInteractive";

const STATS = [
  { id: "experience", value: "1", label: "Work Internship" },
  { id: "devops", value: "5+", label: "DevOps & IaC Tools" },
  { id: "projects", value: "3", label: "Core Projects" },
  { id: "education", value: "2", label: "Academic Paths" },
  { id: "journey", value: "2023", label: "Started BSc Eng" },
];

export default function About() {
  return (
    <section
      id="about"
      className="py-5 sm:py-14 lg:py-16 bg-background-secondary/30 border-y border-zinc-200/20 dark:border-zinc-800/20 relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10 items-center">
          {/* Text Content */}
          <div className="lg:col-span-7">
            {/* Heading + Compact Inline Avatar on Mobile/Tablet (< lg) */}
            <div className="flex items-center gap-3 mb-2 sm:mb-4 lg:block">
              <div className="lg:hidden relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm bg-background-secondary shrink-0">
                <Image
                  src={profileImg}
                  alt="Vanuja Karunaratne"
                  fill
                  sizes="(max-width: 640px) 64px, 80px"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
                  About Me
                </span>
                <h2 className="text-xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mt-0.5 sm:mt-1.5 leading-snug">
                  Bridging the gap between software development and automated
                  infrastructure.
                </h2>
              </div>
            </div>

            <div className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed md:space-y-3">
              <p>
                I am a Computer Engineering undergraduate at the University of
                Ruhuna, deeply focused on DevOps practices and automated cloud
                deployments. I believe that writing great code is only half the
                battle—ensuring it is compiled, tested, containerized, and
                deployed reliably is what delivers true value.
              </p>

              {/* Paragraphs 2 & 3: Server-rendered text passed into thin collapsible client slot */}
              <AboutBioCollapse>
                <div className="space-y-2.5 sm:space-y-3 pt-2.5 md:pt-0">
                  <p>
                    My technical toolkit includes provisioning infrastructure as
                    code (IaC) with Terraform and Ansible, building CI/CD
                    pipelines in Jenkins and GitHub Actions, and containerizing
                    software with Docker. I also build full-stack solutions with
                    React, Next.js, and Node.js.
                  </p>
                  <p>
                    Currently, I am expanding my boundaries into{" "}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-200">
                      MLOps (Machine Learning Operations)
                    </strong>
                    . I am passionate about automating the integration of
                    machine learning models into production—building robust
                    pipelines to handle model training, deployment, tracking,
                    and continuous monitoring.
                  </p>
                </div>
              </AboutBioCollapse>
            </div>

            <AboutStats stats={STATS} />
          </div>

          {/* Desktop Profile Photo Detail (lg+) */}
          <div className="hidden lg:flex lg:col-span-5 justify-center">
            <div className="relative w-80 h-80 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-md bg-background-secondary">
              <Image
                src={profileImg}
                alt="Vanuja Karunaratne"
                fill
                sizes="320px"
                placeholder="blur"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
