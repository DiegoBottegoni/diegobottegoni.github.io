import { FaNode } from "react-icons/fa";
import {
  SiSocketdotio,
  SiPostgresql,
  SiTailwindcss,
  SiPrisma,
  SiRedux,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiReact,
  SiExpress,
  SiDocker,
} from "react-icons/si";

const skillsData = [
  { id: 1, name: "JavaScript", icon: <SiJavascript className="text-8xl" /> },
  { id: 2, name: "TypeScript", icon: <SiTypescript className="text-8xl" /> },

  // Frontend core
  { id: 3, name: "React", icon: <SiReact className="text-8xl" /> },
  { id: 4, name: "Next.js", icon: <SiNextdotjs className="text-8xl" /> },
  { id: 5, name: "Tailwind CSS", icon: <SiTailwindcss className="text-8xl" /> },
  { id: 6, name: "Redux", icon: <SiRedux className="text-8xl" /> },

  // Backend
  { id: 7, name: "Node.js", icon: <FaNode className="text-8xl" /> },
  { id: 8, name: "Express", icon: <SiExpress className="text-8xl" /> },
  { id: 9, name: "Socket.IO", icon: <SiSocketdotio className="text-8xl" /> },

  // Data
  { id: 10, name: "PostgreSQL", icon: <SiPostgresql className="text-8xl" /> },
  { id: 11, name: "Prisma", icon: <SiPrisma className="text-8xl" /> },

  // Infra
  { id: 12, name: "Docker", icon: <SiDocker className="text-8xl" /> },
];

const duplicatedSkills = [...skillsData, ...skillsData, ...skillsData];

const LogoCarousel = () => {
  return (
    <div className="group/carousel w-full overflow-hidden pt-14 pb-6 text-gray-900 flex select-none">
      {[...Array(2)].map((_, i) => (
        <div
          key={i}
          className="flex shrink-0 animate-scroll-tech gap-24 sm:gap-32 md:gap-48 items-center min-w-full px-12 group-hover/carousel:[animation-play-state:paused]"
        >
          {duplicatedSkills.map((skill, index) => (
            <div
              key={`${skill.id}-${index}`}
              className="group relative h-24 w-24 flex-shrink-0 flex items-center justify-center"
            >
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 scale-95 whitespace-nowrap rounded-full border border-gray-900/20 bg-white/10 px-3 py-1 text-sm text-gray-900 opacity-0 backdrop-blur-sm transition duration-200 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
                {skill.name}
              </span>
              {skill.icon}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default LogoCarousel;
