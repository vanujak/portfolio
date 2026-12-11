import Image from "next/image";
import easycaseImg from "../../public/projects/easycase.webp";
import scalelabImg from "../../public/projects/scalelab.webp";
import sayidoImg from "../../public/projects/sayido.webp";
import ProjectsInteractive from "./ProjectsInteractive";

const PROJECTS = [
  {
    title: "EasyCase",
    image: easycaseImg,
    description:
      "A full-stack case management system featuring legal workflows and client data management. Fully containerized with Docker, automated via a Jenkins CI/CD pipeline, and provisioned with Terraform & Ansible.",
    tags: [
      "MongoDB",
      "Express",
      "React",
      "Node.js",
      "Docker",
      "Terraform",
      "Ansible",
      "Jenkins",
    ],
    link: "https://easycase.site",
    github: "https://github.com/vanujak/easycasecicd.git",
  },
  {
    title: "ScaleLab",
    image: scalelabImg,
    description:
      "A distributed systems simulation platform for designing custom system topologies, executing traffic simulations, and rendering WebSocket-based real-time system monitoring metrics.",
    tags: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "NestJS",
      "WebSockets",
      "JWT/OAuth",
    ],
    link: "#",
    github: "https://github.com/vanujak",
  },
  {
    title: "SayIDo",
    image: sayidoImg,
    description:
      "A mobile wedding directory application enabling vendors to manage profiles, bookings, and reservations. Features robust JWT/GraphQL authentication and a real-time chat interface.",
    tags: ["React Native", "Expo", "TypeScript", "GraphQL", "WebSockets"],
    link: "#",
    github: "https://github.com/vanujak",
  },
];

export default function Projects() {
  const projectItems = PROJECTS.map((project) => {
    const previewTags = project.tags.slice(0, 3).join(" · ");
    const extraTagCount = Math.max(0, project.tags.length - 3);

    return {
      title: project.title,
      link: project.link,
      github: project.github,
      mobileHeader: (
        <>
          <div className="w-14 h-11 rounded-lg bg-background dark:bg-zinc-900/50 border border-zinc-200/50 dark:border-zinc-800/50 relative overflow-hidden shrink-0 flex items-center justify-center">
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="56px"
              placeholder="blur"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 leading-snug truncate">
              {project.title}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              {previewTags}
              {extraTagCount > 0 ? ` +${extraTagCount}` : ""}
            </p>
          </div>
        </>
      ),
      cardBody: (
        <>
          <div className="h-32 sm:h-40 w-full bg-background dark:bg-zinc-900/50 rounded-xl mb-2.5 sm:mb-4 flex items-center justify-center relative overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50">
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 360px"
              placeholder="blur"
              className="object-cover"
            />
          </div>

          <h3 className="hidden md:block text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            {project.title}
          </h3>

          <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed mb-2.5 md:mb-4 md:flex-grow">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-2.5 md:mb-4">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800/80 px-2.5 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </>
      ),
    };
  });

  return (
    <section
      id="projects"
      className="cv-auto py-5 sm:py-14 lg:py-16 bg-transparent"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-3.5 sm:mb-10">
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
            My Portfolio
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mt-1 sm:mt-1.5">
            Featured Projects
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 sm:mt-2 text-sm sm:text-base">
            A selection of my recent works. Each project represents different
            engineering challenges and how they were solved.
          </p>
        </div>

        <ProjectsInteractive items={projectItems} />
      </div>
    </section>
  );
}
