"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lock,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { GithubIcon } from "./SocialIcons";
import {
  additionalProjects as defaultAdditionalProjects,
  featuredProjects as defaultFeaturedProjects,
  type AdditionalProjectItem,
  type ProjectCategory,
  type ProjectItem,
  type SectionCustomTab,
} from "@/data/portfolio";

type SortOption = "recent" | "oldest" | "title";

interface UnifiedProject {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  dateLabel: string;
  categories: ProjectCategory[];
  languages: string[];
  techStack: string[];
  features: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  isLive: boolean;
  monogram: string;
  previewKind: "analytics" | "map" | "portal" | "api" | "dns" | "agent";
}

function ProjectPreview({ kind, title }: { kind: UnifiedProject["previewKind"]; title: string }) {
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-neutral-100 p-4 dark:bg-neutral-900">
      <div className="h-full w-full rounded-lg border border-neutral-200/90 bg-white p-3 shadow-xs transition-transform duration-300 group-hover:scale-[1.02] dark:border-neutral-800 dark:bg-neutral-950">
        {/* Mini browser bar */}
        <div className="flex items-center justify-between border-b border-neutral-100 pb-2 dark:border-neutral-800">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
          </div>
          <span className="font-mono text-[9px] text-neutral-400">{title}</span>
        </div>

        {/* Mini wireframe content per project */}
        {kind === "analytics" ? (
          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              <div className="h-6 rounded bg-neutral-100 dark:bg-neutral-900" />
              <div className="h-6 rounded bg-neutral-100 dark:bg-neutral-900" />
              <div className="h-6 rounded bg-emerald-50 dark:bg-emerald-950/40" />
            </div>
            <div className="flex h-16 items-end gap-1.5 pt-2">
              <div className="h-8 flex-1 rounded-t bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-12 flex-1 rounded-t bg-neutral-300 dark:bg-neutral-700" />
              <div className="h-10 flex-1 rounded-t bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-14 flex-1 rounded-t bg-neutral-900 dark:bg-white" />
              <div className="h-7 flex-1 rounded-t bg-emerald-400/70" />
            </div>
          </div>
        ) : kind === "map" ? (
          <div className="relative mt-3 flex h-24 items-center justify-center rounded-md bg-neutral-50 dark:bg-neutral-900">
            <div className="h-16 w-16 rounded-full border border-dashed border-neutral-400 bg-neutral-200/50 dark:border-neutral-600 dark:bg-neutral-800/50" />
            <div className="absolute h-3 w-3 rounded-full bg-neutral-900 ring-4 ring-neutral-900/15 dark:bg-white dark:ring-white/20" />
          </div>
        ) : kind === "portal" ? (
          <div className="mt-3 grid grid-cols-4 gap-2">
            <div className="col-span-1 space-y-1.5 rounded bg-neutral-50 p-1.5 dark:bg-neutral-900">
              <div className="h-2 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-2 w-3/4 rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-2 w-5/6 rounded bg-neutral-200 dark:bg-neutral-800" />
            </div>
            <div className="col-span-3 space-y-1.5">
              <div className="h-5 rounded bg-neutral-100 dark:bg-neutral-900" />
              <div className="h-5 rounded bg-neutral-100 dark:bg-neutral-900" />
              <div className="h-5 rounded bg-neutral-100 dark:bg-neutral-900" />
            </div>
          </div>
        ) : (
          <div className="mt-3 space-y-1.5 font-mono text-[9px] text-neutral-500 dark:text-neutral-400">
            <div className="rounded bg-neutral-50 px-2 py-1 dark:bg-neutral-900">
              MCP / Agent Runtime
            </div>
            <div className="rounded bg-neutral-50 px-2 py-1 dark:bg-neutral-900">
              Validated Endpoints &amp; Workflows
            </div>
            <div className="h-4 w-2/3 rounded bg-neutral-100 dark:bg-neutral-900" />
          </div>
        )}
      </div>
    </div>
  );
}

interface ProjectsProps {
  featured?: ProjectItem[];
  additional?: AdditionalProjectItem[];
  customTabs?: SectionCustomTab[];
}

export function Projects({
  featured = defaultFeaturedProjects,
  additional = defaultAdditionalProjects,
  customTabs = [],
}: ProjectsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ProjectCategory
  >("All");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [activeCustomTabId, setActiveCustomTabId] = useState<string>("default");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedProject, setSelectedProject] = useState<UnifiedProject | null>(
    null
  );

  const PROJECTS_PER_PAGE = 6;

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const allProjects: UnifiedProject[] = useMemo(() => {
    const mappedFeatured: UnifiedProject[] = featured.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      date: p.date,
      dateLabel: p.dateLabel,
      categories: p.categories,
      languages: p.languages,
      techStack: p.techStack,
      features: p.features,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      isLive: p.isLive ?? Boolean(p.liveUrl),
      monogram: p.title.slice(0, 2).toUpperCase(),
      previewKind:
        p.id === "cloudspend"
          ? "analytics"
          : p.id === "zonenotify"
          ? "map"
          : "portal",
    }));

    const mappedAdditional: UnifiedProject[] = additional.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.categories.join(" · "),
      description: p.description,
      date: p.date,
      dateLabel: p.dateLabel,
      categories: p.categories,
      languages: p.languages,
      techStack: p.techStack,
      features: [],
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl ?? null,
      isLive: p.isLive ?? Boolean(p.liveUrl),
      monogram: p.title.slice(0, 2).toUpperCase(),
      previewKind:
        p.id === "similarweb-mcp"
          ? "api"
          : p.id === "cloudflare-mcp"
          ? "dns"
          : "agent",
    }));

    return [...mappedFeatured, ...mappedAdditional];
  }, [featured, additional]);

  const availableLanguages = useMemo(() => {
    const langs = new Set<string>();
    allProjects.forEach((p) => p.languages.forEach((l) => langs.add(l)));
    return ["All", ...Array.from(langs).sort()];
  }, [allProjects]);

  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    allProjects.forEach((p) => p.categories.forEach((c) => cats.add(c)));
    return ["All", ...Array.from(cats)];
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allProjects.filter((project) => {
      if (
        selectedCategory !== "All" &&
        !project.categories.includes(selectedCategory)
      ) {
        return false;
      }
      if (
        selectedLanguage !== "All" &&
        !project.languages.includes(selectedLanguage)
      ) {
        return false;
      }
      if (!q) return true;
      const hay = [
        project.title,
        project.subtitle,
        project.description,
        ...project.techStack,
        ...project.languages,
        ...project.categories,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "oldest") return a.date.localeCompare(b.date);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return b.date.localeCompare(a.date);
    });
  }, [allProjects, searchQuery, selectedCategory, selectedLanguage, sortBy]);

  const activeCustomTab = useMemo(
    () => customTabs.find((tab) => tab.id === activeCustomTabId) ?? null,
    [customTabs, activeCustomTabId]
  );

  const customTabProjects: UnifiedProject[] = useMemo(() => {
    if (!activeCustomTab) return [];
    return activeCustomTab.items.map((item) => {
      const sourceId = item.id.startsWith("src-") ? item.id.slice(4) : item.id;
      const matched = allProjects.find((p) => p.id === sourceId);
      if (matched) return matched;
      return {
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || "Project",
        description: item.description,
        date: "2026-01",
        dateLabel: item.badge || "2026",
        categories: ["Full-Stack"],
        languages: [],
        techStack: item.tags,
        features: [],
        githubUrl: null,
        liveUrl: item.linkUrl,
        isLive: Boolean(item.linkUrl),
        monogram: (item.title || "PR").slice(0, 2).toUpperCase(),
        previewKind: "portal",
      };
    });
  }, [activeCustomTab, allProjects]);

  const displayedProjects = activeCustomTab
    ? customTabProjects
    : filteredProjects;

  const totalPages = Math.max(
    1,
    Math.ceil(displayedProjects.length / PROJECTS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = useMemo(() => {
    const start = (safePage - 1) * PROJECTS_PER_PAGE;
    return displayedProjects.slice(start, start + PROJECTS_PER_PAGE);
  }, [displayedProjects, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCategory,
    selectedLanguage,
    sortBy,
    activeCustomTabId,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "All" ||
    selectedLanguage !== "All" ||
    sortBy !== "recent";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedLanguage("All");
    setSortBy("recent");
  };

  return (
    <section id="projects" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
          My works
        </h2>

        {customTabs.length > 0 ? (
          <div
            role="tablist"
            aria-label="Project section tabs"
            className="mt-5 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCustomTabId === "default"}
              onClick={() => setActiveCustomTabId("default")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeCustomTabId === "default"
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
              }`}
            >
              All Projects
            </button>
            {customTabs.map((tab) => {
              const active = activeCustomTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCustomTabId(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-6">
        {/* Filter pills + Search/Language/Sort dropdowns (shown on default taab) */}
        {!activeCustomTab ? (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category pills (like reference screenshot) */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-2"
          >
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search, Language dropdown, Sort dropdown */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-full border border-neutral-200 bg-white py-1.5 pl-8 pr-7 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <select
              aria-label="Filter by language"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-700 outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === "All" ? "Language: All" : lang}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-700 outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <option value="recent">Sort: Recent</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="title">Sort: A–Z</option>
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                aria-label="Reset filters"
                className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:text-neutral-300"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            ) : null}
          </div>
        </div>
        ) : null}

        {/* Empty state */}
        {displayedProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center dark:border-neutral-800 dark:bg-neutral-900">
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">
              No matching projects found.
            </p>
            {!activeCustomTab ? (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                Reset Filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                onClick={() => setSelectedProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                aria-label={`View details for ${project.title}`}
                className="group flex cursor-pointer flex-col rounded-2xl p-2 -m-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900/50"
              >
                <ProjectPreview kind={project.previewKind} title={project.title} />

                {/* Bottom row: logo badge + title + live indicator + year */}
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-900 font-mono text-[10px] font-bold text-white dark:bg-white dark:text-neutral-900">
                      {project.monogram}
                    </span>
                    <h3 className="truncate text-sm font-bold text-neutral-900 dark:text-white">
                      {project.title}
                    </h3>
                    {project.isLive ? (
                      <span
                        title="Live project"
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Live
                      </span>
                    ) : null}
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-neutral-400">
                    {project.dateLabel}
                  </span>
                </div>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {project.description}
                </p>

                {/* Tech pills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Links */}
                <div className="mt-3 flex items-center gap-3 text-xs">
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-neutral-900 hover:underline dark:text-white"
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Repo Pending
                    </span>
                  )}

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-neutral-900 hover:underline dark:text-white"
                    >
                      Live
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : null}

                  <span className="ml-auto text-[11px] font-medium text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-white">
                    View details →
                  </span>
                </div>
              </motion.article>
              ))}
            </div>

            {totalPages > 1 ? (
              <nav
                aria-label="Projects pagination"
                className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-6 dark:border-neutral-800"
              >
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Showing{" "}
                  <strong className="text-neutral-900 dark:text-white">
                    {(safePage - 1) * PROJECTS_PER_PAGE + 1}–
                    {Math.min(
                      safePage * PROJECTS_PER_PAGE,
                      displayedProjects.length
                    )}
                  </strong>{" "}
                  of {displayedProjects.length} projects
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    aria-label="Previous page"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => {
                      const active = pageNum === safePage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          aria-current={active ? "page" : undefined}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                            active
                              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                              : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={safePage >= totalPages}
                    aria-label="Next page"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            ) : null}
          </>
        )}
        </div>
      </div>

      {/* Project Details Modal */}
      <AnimatePresence>
        {selectedProject ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-neutral-800 dark:bg-neutral-950"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-900 font-mono text-xs font-bold text-white dark:bg-white dark:text-neutral-900">
                    {selectedProject.monogram}
                  </span>
                  <div>
                    <h3
                      id="project-modal-title"
                      className="flex items-center gap-2 text-xl font-bold text-neutral-900 dark:text-white"
                    >
                      <span>{selectedProject.title}</span>
                      {selectedProject.isLive ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Live
                        </span>
                      ) : null}
                    </h3>
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                      {selectedProject.subtitle} · {selectedProject.dateLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Preview */}
              <div className="mt-5">
                <ProjectPreview
                  kind={selectedProject.previewKind}
                  title={selectedProject.title}
                />
              </div>

              {/* Full Description */}
              <p className="mt-5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {selectedProject.description}
              </p>

              {/* Key Features */}
              {selectedProject.features.length > 0 ? (
                <div className="mt-5">
                  <h4 className="text-xs font-semibold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                    Key Features
                  </h4>
                  <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {selectedProject.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-xs text-neutral-700 dark:text-neutral-300"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-900 dark:text-white"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Categories & Tech Stack */}
              <div className="mt-5 space-y-3">
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                    Tech Stack &amp; Languages
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedProject.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer Links */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5 dark:border-neutral-800">
                <div className="flex flex-wrap items-center gap-3">
                  {selectedProject.githubUrl ? (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                      View on GitHub
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Repository URL Pending
                    </span>
                  )}

                  {selectedProject.liveUrl ? (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-800 transition-colors hover:border-neutral-900 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-white"
                    >
                      Live Demo
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:text-neutral-300"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
