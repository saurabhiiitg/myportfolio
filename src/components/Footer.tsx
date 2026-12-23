import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";
import { navLinks, personalInfo as defaultPersonalInfo } from "@/data/portfolio";

export function Footer({
  personal = defaultPersonalInfo,
  hiddenSections = [],
}: {
  personal?: typeof defaultPersonalInfo;
  hiddenSections?: string[];
}) {
  const year = new Date().getFullYear();
  const visibleNavLinks = navLinks.filter(
    (link) => !hiddenSections.includes(link.id)
  );

  return (
    <footer className="border-t border-slate-200/80 bg-white/50 py-10 dark:border-slate-800/80 dark:bg-[#050816]/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {personal.name}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            &copy; {year} {personal.name}. Built with Next.js 15 &amp;
            Tailwind CSS.
          </p>
        </div>

        <ul className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          {visibleNavLinks.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href={personal.social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:text-blue-400"
          >
            <GithubIcon className="h-4 w-4" />
          </a>
          <a
            href={personal.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:text-blue-400"
          >
            <LinkedinIcon className="h-4 w-4" />
          </a>
          <a
            href={`mailto:${personal.email}`}
            aria-label="Email"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:text-blue-400"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
