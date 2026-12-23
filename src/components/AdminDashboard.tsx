"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  KeyRound,
  LogOut,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { PortfolioData } from "@/lib/portfolio-store";
import type {
  BuiltinSectionId,
  CustomSectionItem,
  ProjectCategory,
} from "@/data/portfolio";

type AdminTab =
  | "profile"
  | "projects"
  | "experience"
  | "skills"
  | "achievements"
  | "custom";

const DEFAULT_CATEGORIES: ProjectCategory[] = [
  "Full-Stack",
  "Cloud & AI",
  "MCP & Agents",
];

const SECTION_OPTIONS: { id: BuiltinSectionId; label: string }[] = [
  { id: "about", label: "About Me" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "My works (Projects)" },
  { id: "skills", label: "Technical Skills" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

function getSectionSourceItems(
  data: PortfolioData,
  sectionId: BuiltinSectionId
): CustomSectionItem[] {
  switch (sectionId) {
    case "projects":
      return [
        ...data.featuredProjects.map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          badge: p.dateLabel,
          description: p.description,
          tags: p.techStack,
          linkUrl: p.liveUrl || p.githubUrl,
          linkLabel: p.liveUrl ? "Live Demo" : p.githubUrl ? "GitHub" : null,
        })),
        ...data.additionalProjects.map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: p.categories.join(" · "),
          badge: p.dateLabel,
          description: p.description,
          tags: p.techStack,
          linkUrl: p.githubUrl,
          linkLabel: p.githubUrl ? "GitHub" : null,
        })),
      ];
    case "experience":
      return data.experiences.map((e) => ({
        id: e.id,
        title: e.company,
        subtitle: e.role,
        badge: e.duration,
        description: e.responsibilities.join(" "),
        tags: [e.location],
        linkUrl: null,
        linkLabel: null,
      }));
    case "skills":
      return data.skillCategories.map((s) => ({
        id: s.id,
        title: s.label,
        subtitle: `${s.skills.length} skills`,
        badge: "Skills",
        description: s.skills.join(", "),
        tags: s.skills.slice(0, 6),
        linkUrl: null,
        linkLabel: null,
      }));
    case "achievements":
      return data.achievementStats.map((a) => ({
        id: a.id,
        title: a.platform,
        subtitle: a.badge,
        badge: a.metric,
        description: a.highlights.join(" "),
        tags: [],
        linkUrl: a.profileUrl,
        linkLabel: a.profileLabel,
      }));
    case "about":
      return [
        {
          id: "education",
          title: data.personalInfo.education.institution,
          subtitle: data.personalInfo.education.degree,
          badge: data.personalInfo.education.duration,
          description: data.aboutContent.paragraphs[0] ?? "",
          tags: [data.personalInfo.location],
          linkUrl: null,
          linkLabel: null,
        },
        ...data.aboutContent.paragraphs.map((p, i) => ({
          id: `bio-${i}`,
          title: `About Paragraph ${i + 1}`,
          subtitle: data.personalInfo.name,
          badge: "Bio",
          description: p,
          tags: [],
          linkUrl: null,
          linkLabel: null,
        })),
      ];
    case "contact":
      return [
        {
          id: "email",
          title: "Email",
          subtitle: data.personalInfo.email,
          badge: "Direct",
          description: `Reach out at ${data.personalInfo.email}`,
          tags: [data.personalInfo.location],
          linkUrl: `mailto:${data.personalInfo.email}`,
          linkLabel: "Send Email",
        },
        {
          id: "github",
          title: "GitHub",
          subtitle: data.personalInfo.social.github,
          badge: "Profile",
          description: "Open-source repositories and engineering projects.",
          tags: ["GitHub"],
          linkUrl: data.personalInfo.social.github,
          linkLabel: "Open GitHub",
        },
        {
          id: "linkedin",
          title: "LinkedIn",
          subtitle: data.personalInfo.social.linkedin,
          badge: "Profile",
          description: "Professional network and work updates.",
          tags: ["LinkedIn"],
          linkUrl: data.personalInfo.social.linkedin,
          linkLabel: "Open LinkedIn",
        },
      ];
  }
}

function parseCommaList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseLineList(value: string): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialData: PortfolioData | null;
}

export function AdminDashboard({
  initialAuthenticated,
  initialData,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [secretCode, setSecretCode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [data, setData] = useState<PortfolioData | null>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTab>("profile");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allProjectCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    if (data) {
      data.featuredProjects.forEach((p) =>
        p.categories.forEach((c) => set.add(c))
      );
      data.additionalProjects.forEach((p) =>
        p.categories.forEach((c) => set.add(c))
      );
    }
    return Array.from(set);
  }, [data]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: secretCode }),
      });
      const json = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !json.authenticated) {
        setAuthError(json.error || "Invalid secret code.");
        return;
      }

      const dataRes = await fetch("/api/admin/portfolio");
      if (!dataRes.ok) {
        setAuthError("Authenticated, but failed to load portfolio data.");
        return;
      }
      const loaded = (await dataRes.json()) as PortfolioData;
      setData(loaded);
      setAuthenticated(true);
      setSecretCode("");
    } catch {
      setAuthError("Network error while verifying secret code.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/admin/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { saved?: boolean; error?: string };
      if (!res.ok || !json.saved) {
        setSaveMessage({
          type: "error",
          text: json.error || "Failed to save changes.",
        });
        return;
      }
      setSaveMessage({
        type: "success",
        text: "Saved! Your live portfolio has been updated.",
      });
    } catch {
      setSaveMessage({
        type: "error",
        text: "Network error while saving changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!authenticated || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 dark:bg-[#0a0a0b]">
        <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Admin Access
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
            Enter your secret code to add or update portfolio details.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-secret-code"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Secret Code
              </label>
              <input
                id="admin-secret-code"
                type="password"
                required
                autoFocus
                value={secretCode}
                onChange={(e) => setSecretCode(e.target.value)}
                placeholder="Enter secret code"
                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
              />
            </div>

            {authError ? (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {authLoading ? "Verifying..." : "Unlock Admin Panel"}
            </button>
          </form>

          <div className="mt-6 border-t border-neutral-100 pt-4 dark:border-neutral-800">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50/70 pb-20 dark:bg-[#0a0a0b]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-[#0a0a0b]/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-neutral-900 px-2.5 py-1 font-mono text-xs font-bold text-white dark:bg-white dark:text-neutral-900">
              ADMIN
            </span>
            <h1 className="text-sm font-bold text-neutral-900 sm:text-base dark:text-white">
              Portfolio Manager
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              View Live Site
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {saving ? "Publishing..." : "Save & Publish"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:border-rose-400 hover:text-rose-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {saveMessage ? (
          <div
            role="status"
            className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              saveMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            }`}
          >
            {saveMessage.type === "success" ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            <span>{saveMessage.text}</span>
          </div>
        ) : null}

        {/* Section Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              { id: "profile", label: "Profile & Bio" },
              { id: "projects", label: "Projects" },
              { id: "experience", label: "Experience" },
              { id: "skills", label: "Skills" },
              { id: "achievements", label: "Achievements" },
              { id: "custom", label: "Sections & Custom" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* PROFILE & BIO TAB */}
        {activeTab === "profile" ? (
          <div className="space-y-6">
            <section className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Personal &amp; Hero Details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full Name"
                  value={data.personalInfo.name}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: { ...data.personalInfo, name: v },
                    })
                  }
                />
                <Field
                  label="Professional Title"
                  value={data.personalInfo.title}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: { ...data.personalInfo, title: v },
                    })
                  }
                />
                <Field
                  label="Location"
                  value={data.personalInfo.location}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: { ...data.personalInfo, location: v },
                    })
                  }
                />
                <Field
                  label="Email"
                  value={data.personalInfo.email}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: { ...data.personalInfo, email: v },
                    })
                  }
                />
                <Field
                  label="Availability Badge"
                  value={data.personalInfo.availabilityText}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        availabilityText: v,
                      },
                    })
                  }
                />
                <Field
                  label="Resume Path"
                  value={data.personalInfo.resumePath}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: { ...data.personalInfo, resumePath: v },
                    })
                  }
                />
              </div>

              <div className="mt-4 space-y-4">
                <Field
                  label="Hero Headline"
                  value={data.heroContent.headline}
                  onChange={(v) =>
                    setData({
                      ...data,
                      heroContent: { ...data.heroContent, headline: v },
                    })
                  }
                />
                <TextAreaField
                  label="Hero Introduction"
                  rows={2}
                  value={data.heroContent.intro}
                  onChange={(v) =>
                    setData({
                      ...data,
                      heroContent: { ...data.heroContent, intro: v },
                    })
                  }
                />
                <TextAreaField
                  label="Hero Supporting Text"
                  rows={2}
                  value={data.heroContent.supporting}
                  onChange={(v) =>
                    setData({
                      ...data,
                      heroContent: { ...data.heroContent, supporting: v },
                    })
                  }
                />
              </div>
            </section>

            <section className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Education &amp; Social Profiles
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <Field
                  label="Institution"
                  value={data.personalInfo.education.institution}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        education: {
                          ...data.personalInfo.education,
                          institution: v,
                        },
                      },
                    })
                  }
                />
                <Field
                  label="Degree"
                  value={data.personalInfo.education.degree}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        education: {
                          ...data.personalInfo.education,
                          degree: v,
                        },
                      },
                    })
                  }
                />
              </div>
              <div className="mt-4">
                <DateRangeField
                  label="Education Duration"
                  value={data.personalInfo.education.duration}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        education: {
                          ...data.personalInfo.education,
                          duration: v,
                        },
                      },
                    })
                  }
                />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="GitHub URL"
                  value={data.personalInfo.social.github}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        social: { ...data.personalInfo.social, github: v },
                      },
                    })
                  }
                />
                <Field
                  label="LinkedIn URL"
                  value={data.personalInfo.social.linkedin}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        social: { ...data.personalInfo.social, linkedin: v },
                      },
                    })
                  }
                />
                <Field
                  label="LeetCode URL"
                  value={data.personalInfo.social.leetcode}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        social: { ...data.personalInfo.social, leetcode: v },
                      },
                    })
                  }
                />
                <Field
                  label="Codeforces URL"
                  value={data.personalInfo.social.codeforces}
                  onChange={(v) =>
                    setData({
                      ...data,
                      personalInfo: {
                        ...data.personalInfo,
                        social: { ...data.personalInfo.social, codeforces: v },
                      },
                    })
                  }
                />
              </div>

              <div className="mt-4">
                <TextAreaField
                  label="About Me Paragraphs (one paragraph per line)"
                  rows={6}
                  value={data.aboutContent.paragraphs.join("\n")}
                  onChange={(v) =>
                    setData({
                      ...data,
                      aboutContent: { paragraphs: parseLineList(v) },
                    })
                  }
                />
              </div>
            </section>
          </div>
        ) : null}

        {/* PROJECTS TAB */}
        {activeTab === "projects" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Featured Projects ({data.featuredProjects.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    featuredProjects: [
                      {
                        id: `project-${Date.now()}`,
                        title: "New Project",
                        subtitle: "Project Subtitle",
                        description: "Describe what this project does.",
                        date: new Date().toISOString().slice(0, 10),
                        dateLabel: String(new Date().getFullYear()),
                        categories: ["Full-Stack"],
                        languages: ["TypeScript"],
                        techStack: ["Next.js", "TypeScript"],
                        features: ["Key feature 1"],
                        githubUrl: null,
                        liveUrl: null,
                        isLive: false,
                        accent: "blue",
                      },
                      ...data.featuredProjects,
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Featured Project
              </button>
            </div>

            {data.featuredProjects.map((project, idx) => (
              <div
                key={project.id}
                className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    {project.title || "Untitled Project"}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        featuredProjects: data.featuredProjects.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Field
                    label="Title"
                    value={project.title}
                    onChange={(v) => {
                      const next = [...data.featuredProjects];
                      next[idx] = { ...project, title: v };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />
                  <Field
                    label="Subtitle"
                    value={project.subtitle}
                    onChange={(v) => {
                      const next = [...data.featuredProjects];
                      next[idx] = { ...project, subtitle: v };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />
                  <DateField
                    label="Project Date"
                    value={project.date}
                    onChange={(v) => {
                      const next = [...data.featuredProjects];
                      next[idx] = {
                        ...project,
                        date: v,
                        dateLabel: formatDateLabel(v, project.dateLabel),
                      };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />
                  <Field
                    label="Display Year/Label"
                    value={project.dateLabel}
                    onChange={(v) => {
                      const next = [...data.featuredProjects];
                      next[idx] = { ...project, dateLabel: v };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />
                </div>

                <div className="mt-4 space-y-4">
                  <TextAreaField
                    label="Description"
                    rows={2}
                    value={project.description}
                    onChange={(v) => {
                      const next = [...data.featuredProjects];
                      next[idx] = { ...project, description: v };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />

                  <CategoryPicker
                    selected={project.categories}
                    allCategories={allProjectCategories}
                    onChange={(nextCats) => {
                      const next = [...data.featuredProjects];
                      next[idx] = { ...project, categories: nextCats };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Languages (comma-separated)"
                      value={project.languages.join(", ")}
                      onChange={(v) => {
                        const next = [...data.featuredProjects];
                        next[idx] = {
                          ...project,
                          languages: parseCommaList(v),
                        };
                        setData({ ...data, featuredProjects: next });
                      }}
                    />
                    <Field
                      label="Tech Stack (comma-separated)"
                      value={project.techStack.join(", ")}
                      onChange={(v) => {
                        const next = [...data.featuredProjects];
                        next[idx] = {
                          ...project,
                          techStack: parseCommaList(v),
                        };
                        setData({ ...data, featuredProjects: next });
                      }}
                    />
                    <Field
                      label="GitHub URL (optional)"
                      value={project.githubUrl ?? ""}
                      onChange={(v) => {
                        const next = [...data.featuredProjects];
                        next[idx] = {
                          ...project,
                          githubUrl: v.trim() || null,
                        };
                        setData({ ...data, featuredProjects: next });
                      }}
                    />
                    <Field
                      label="Live URL (optional)"
                      value={project.liveUrl ?? ""}
                      onChange={(v) => {
                        const next = [...data.featuredProjects];
                        next[idx] = {
                          ...project,
                          liveUrl: v.trim() || null,
                        };
                        setData({ ...data, featuredProjects: next });
                      }}
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    <input
                      type="checkbox"
                      checked={project.isLive ?? Boolean(project.liveUrl)}
                      onChange={(e) => {
                        const next = [...data.featuredProjects];
                        next[idx] = {
                          ...project,
                          isLive: e.target.checked,
                        };
                        setData({ ...data, featuredProjects: next });
                      }}
                    />
                    <span>Live Project (show Live badge on card)</span>
                  </label>

                  <TextAreaField
                    label="Key Features (one per line)"
                    rows={3}
                    value={project.features.join("\n")}
                    onChange={(v) => {
                      const next = [...data.featuredProjects];
                      next[idx] = {
                        ...project,
                        features: parseLineList(v),
                      };
                      setData({ ...data, featuredProjects: next });
                    }}
                  />
                </div>
              </div>
            ))}

            {/* Additional Projects */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Additional Projects &amp; Integrations ({data.additionalProjects.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    additionalProjects: [
                      {
                        id: `additional-${Date.now()}`,
                        title: "New Integration / Project",
                        description: "Describe this integration or project.",
                        date: new Date().toISOString().slice(0, 10),
                        dateLabel: String(new Date().getFullYear()),
                        categories: ["MCP & Agents"],
                        languages: ["TypeScript"],
                        techStack: ["MCP", "TypeScript"],
                        githubUrl: null,
                        liveUrl: null,
                        isLive: false,
                      },
                      ...data.additionalProjects,
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Additional Project
              </button>
            </div>

            {data.additionalProjects.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    {item.title || "Untitled Project"}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        additionalProjects: data.additionalProjects.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Title"
                    value={item.title}
                    onChange={(v) => {
                      const next = [...data.additionalProjects];
                      next[idx] = { ...item, title: v };
                      setData({ ...data, additionalProjects: next });
                    }}
                  />
                  <DateField
                    label="Project Date"
                    value={item.date}
                    onChange={(v) => {
                      const next = [...data.additionalProjects];
                      next[idx] = {
                        ...item,
                        date: v,
                        dateLabel: formatDateLabel(v, item.dateLabel),
                      };
                      setData({ ...data, additionalProjects: next });
                    }}
                  />
                  <Field
                    label="Display Year/Label"
                    value={item.dateLabel}
                    onChange={(v) => {
                      const next = [...data.additionalProjects];
                      next[idx] = { ...item, dateLabel: v };
                      setData({ ...data, additionalProjects: next });
                    }}
                  />
                </div>

                <div className="mt-4 space-y-4">
                  <TextAreaField
                    label="Description"
                    rows={2}
                    value={item.description}
                    onChange={(v) => {
                      const next = [...data.additionalProjects];
                      next[idx] = { ...item, description: v };
                      setData({ ...data, additionalProjects: next });
                    }}
                  />

                  <CategoryPicker
                    selected={item.categories}
                    allCategories={allProjectCategories}
                    onChange={(nextCats) => {
                      const next = [...data.additionalProjects];
                      next[idx] = { ...item, categories: nextCats };
                      setData({ ...data, additionalProjects: next });
                    }}
                  />

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field
                      label="Languages (comma-separated)"
                      value={item.languages.join(", ")}
                      onChange={(v) => {
                        const next = [...data.additionalProjects];
                        next[idx] = {
                          ...item,
                          languages: parseCommaList(v),
                        };
                        setData({ ...data, additionalProjects: next });
                      }}
                    />
                    <Field
                      label="Tech Stack (comma-separated)"
                      value={item.techStack.join(", ")}
                      onChange={(v) => {
                        const next = [...data.additionalProjects];
                        next[idx] = {
                          ...item,
                          techStack: parseCommaList(v),
                        };
                        setData({ ...data, additionalProjects: next });
                      }}
                    />
                    <Field
                      label="GitHub URL (optional)"
                      value={item.githubUrl ?? ""}
                      onChange={(v) => {
                        const next = [...data.additionalProjects];
                        next[idx] = {
                          ...item,
                          githubUrl: v.trim() || null,
                        };
                        setData({ ...data, additionalProjects: next });
                      }}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Live URL (optional)"
                      value={item.liveUrl ?? ""}
                      onChange={(v) => {
                        const next = [...data.additionalProjects];
                        next[idx] = {
                          ...item,
                          liveUrl: v.trim() || null,
                        };
                        setData({ ...data, additionalProjects: next });
                      }}
                    />
                    <label className="flex items-end pb-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                      <span className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.isLive ?? Boolean(item.liveUrl)}
                          onChange={(e) => {
                            const next = [...data.additionalProjects];
                            next[idx] = {
                              ...item,
                              isLive: e.target.checked,
                            };
                            setData({ ...data, additionalProjects: next });
                          }}
                        />
                        Live Project (show Live badge on card)
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* EXPERIENCE TAB */}
        {activeTab === "experience" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Work Experience ({data.experiences.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    experiences: [
                      {
                        id: `exp-${Date.now()}`,
                        company: "New Company",
                        monogram: "NC",
                        role: "Software Engineer",
                        kind: "work",
                        duration: "2026 – Present",
                        location: "Bengaluru, India",
                        accent: "from-neutral-700 to-neutral-900",
                        responsibilities: ["Built scalable backend services."],
                      },
                      ...data.experiences,
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Experience
              </button>
            </div>

            {data.experiences.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    {exp.company}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        experiences: data.experiences.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field
                    label="Company"
                    value={exp.company}
                    onChange={(v) => {
                      const next = [...data.experiences];
                      next[idx] = { ...exp, company: v };
                      setData({ ...data, experiences: next });
                    }}
                  />
                  <Field
                    label="Monogram"
                    value={exp.monogram}
                    onChange={(v) => {
                      const next = [...data.experiences];
                      next[idx] = { ...exp, monogram: v };
                      setData({ ...data, experiences: next });
                    }}
                  />
                  <Field
                    label="Role"
                    value={exp.role}
                    onChange={(v) => {
                      const next = [...data.experiences];
                      next[idx] = { ...exp, role: v };
                      setData({ ...data, experiences: next });
                    }}
                  />
                  <Field
                    label="Location"
                    value={exp.location}
                    onChange={(v) => {
                      const next = [...data.experiences];
                      next[idx] = { ...exp, location: v };
                      setData({ ...data, experiences: next });
                    }}
                  />
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Tab Category
                    </span>
                    <select
                      value={exp.kind ?? "work"}
                      onChange={(e) => {
                        const next = [...data.experiences];
                        next[idx] = {
                          ...exp,
                          kind: e.target.value as "work" | "open-source",
                        };
                        setData({ ...data, experiences: next });
                      }}
                      className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
                    >
                      <option value="work">Work Experience</option>
                      <option value="open-source">Open Source</option>
                    </select>
                  </label>
                </div>

                <div className="mt-4">
                  <DateRangeField
                    label="Experience Duration"
                    value={exp.duration}
                    onChange={(v) => {
                      const next = [...data.experiences];
                      next[idx] = { ...exp, duration: v };
                      setData({ ...data, experiences: next });
                    }}
                  />
                </div>

                <div className="mt-4">
                  <TextAreaField
                    label="Responsibilities (one bullet per line)"
                    rows={4}
                    value={exp.responsibilities.join("\n")}
                    onChange={(v) => {
                      const next = [...data.experiences];
                      next[idx] = {
                        ...exp,
                        responsibilities: parseLineList(v),
                      };
                      setData({ ...data, experiences: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* SKILLS TAB */}
        {activeTab === "skills" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Skill Categories ({data.skillCategories.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    skillCategories: [
                      ...data.skillCategories,
                      {
                        id: `skill-${Date.now()}`,
                        label: "New Category",
                        skills: ["Skill 1", "Skill 2"],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Category
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {data.skillCategories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-500 uppercase">
                      Category {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          skillCategories: data.skillCategories.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-xs font-medium text-rose-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="mt-3 space-y-3">
                    <Field
                      label="Category Label"
                      value={cat.label}
                      onChange={(v) => {
                        const next = [...data.skillCategories];
                        next[idx] = { ...cat, label: v };
                        setData({ ...data, skillCategories: next });
                      }}
                    />
                    <TextAreaField
                      label="Skills (comma-separated)"
                      rows={2}
                      value={cat.skills.join(", ")}
                      onChange={(v) => {
                        const next = [...data.skillCategories];
                        next[idx] = { ...cat, skills: parseCommaList(v) };
                        setData({ ...data, skillCategories: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ACHIEVEMENTS TAB */}
        {activeTab === "achievements" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Achievements &amp; Competitive Programming ({data.achievementStats.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    achievementStats: [
                      ...data.achievementStats,
                      {
                        id: `stat-${Date.now()}`,
                        platform: "New Platform",
                        metric: "100+",
                        badge: "Highlight",
                        highlights: ["Achievement detail"],
                        profileUrl: null,
                        profileLabel: null,
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Achievement
              </button>
            </div>

            {data.achievementStats.map((stat, idx) => (
              <div
                key={stat.id}
                className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    {stat.platform}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        achievementStats: data.achievementStats.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="text-xs font-medium text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Platform"
                    value={stat.platform}
                    onChange={(v) => {
                      const next = [...data.achievementStats];
                      next[idx] = { ...stat, platform: v };
                      setData({ ...data, achievementStats: next });
                    }}
                  />
                  <Field
                    label="Metric"
                    value={stat.metric}
                    onChange={(v) => {
                      const next = [...data.achievementStats];
                      next[idx] = { ...stat, metric: v };
                      setData({ ...data, achievementStats: next });
                    }}
                  />
                  <Field
                    label="Badge"
                    value={stat.badge}
                    onChange={(v) => {
                      const next = [...data.achievementStats];
                      next[idx] = { ...stat, badge: v };
                      setData({ ...data, achievementStats: next });
                    }}
                  />
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Profile URL (optional)"
                    value={stat.profileUrl ?? ""}
                    onChange={(v) => {
                      const next = [...data.achievementStats];
                      next[idx] = { ...stat, profileUrl: v.trim() || null };
                      setData({ ...data, achievementStats: next });
                    }}
                  />
                  <Field
                    label="Profile Label (optional)"
                    value={stat.profileLabel ?? ""}
                    onChange={(v) => {
                      const next = [...data.achievementStats];
                      next[idx] = { ...stat, profileLabel: v.trim() || null };
                      setData({ ...data, achievementStats: next });
                    }}
                  />
                </div>

                <div className="mt-4">
                  <TextAreaField
                    label="Highlights (one per line)"
                    rows={3}
                    value={stat.highlights.join("\n")}
                    onChange={(v) => {
                      const next = [...data.achievementStats];
                      next[idx] = { ...stat, highlights: parseLineList(v) };
                      setData({ ...data, achievementStats: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* CUSTOM SECTIONS TAB */}
        {activeTab === "custom" ? (
          <div className="space-y-6">
            {/* Built-in Sections Visibility (Remove / Restore) */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Built-in Portfolio Sections
              </h2>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Remove or restore any built-in section from your live portfolio and navigation bar.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { id: "about", label: "About Me" },
                  { id: "experience", label: "Work Experience & Open Source" },
                  { id: "projects", label: "My works (Projects)" },
                  { id: "skills", label: "Technical Skills" },
                  { id: "achievements", label: "Achievements" },
                  { id: "contact", label: "Contact" },
                ].map((sec) => {
                  const hiddenList = data.hiddenSections ?? [];
                  const isHidden = hiddenList.includes(sec.id);
                  return (
                    <div
                      key={sec.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-neutral-800"
                    >
                      <div>
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                          {sec.label}
                        </p>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {isHidden ? "Removed from page" : "Visible on page"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextHidden = isHidden
                            ? hiddenList.filter((id) => id !== sec.id)
                            : [...hiddenList, sec.id];
                          setData({ ...data, hiddenSections: nextHidden });
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          isHidden
                            ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                            : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                        }`}
                      >
                        {isHidden ? "Restore" : "Remove"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Tabs Inside Built-in Sections */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Custom Tabs Inside Sections ({(data.sectionCustomTabs ?? []).length})
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Add extra tabs inside any section (About, Experience, Projects, Skills, Achievements, Contact).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      sectionCustomTabs: [
                        ...(data.sectionCustomTabs ?? []),
                        {
                          id: `tab-${Date.now()}`,
                          sectionId: "about",
                          label: "New Tab",
                          items: [
                            {
                              id: `tab-item-${Date.now()}`,
                              title: "New Card",
                              subtitle: "",
                              badge: "2026",
                              description: "Details for this custom tab item.",
                              tags: [],
                              linkUrl: null,
                              linkLabel: null,
                            },
                          ],
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Custom Tab
                </button>
              </div>

              {(data.sectionCustomTabs ?? []).length > 0 ? (
                <div className="mt-5 space-y-5">
                  {(data.sectionCustomTabs ?? []).map((tab, tIdx) => (
                    <div
                      key={tab.id}
                      className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-neutral-900 dark:text-white">
                          {tab.label || "Untitled Tab"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              sectionCustomTabs: (
                                data.sectionCustomTabs ?? []
                              ).filter((_, i) => i !== tIdx),
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete Tab
                        </button>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                            Target Section
                          </span>
                          <select
                            value={tab.sectionId}
                            onChange={(e) => {
                              const next = [...(data.sectionCustomTabs ?? [])];
                              next[tIdx] = {
                                ...tab,
                                sectionId: e.target.value as BuiltinSectionId,
                              };
                              setData({ ...data, sectionCustomTabs: next });
                            }}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
                          >
                            {SECTION_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <Field
                          label="Tab Label"
                          value={tab.label}
                          onChange={(v) => {
                            const next = [...(data.sectionCustomTabs ?? [])];
                            next[tIdx] = { ...tab, label: v };
                            setData({ ...data, sectionCustomTabs: next });
                          }}
                        />
                      </div>

                      <div className="mt-4 space-y-3 border-t border-neutral-100 pt-3 dark:border-neutral-800">
                        {/* Select existing items from the target section */}
                        {(() => {
                          const sourceItems = getSectionSourceItems(
                            data,
                            tab.sectionId
                          );
                          return (
                            <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/40">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                                  Select Existing Items from Section ({sourceItems.length})
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const existingIds = new Set(
                                        tab.items.map((it) => it.id)
                                      );
                                      const toAdd = sourceItems
                                        .filter(
                                          (src) =>
                                            !existingIds.has(`src-${src.id}`)
                                        )
                                        .map((src) => ({
                                          ...src,
                                          id: `src-${src.id}`,
                                        }));
                                      const next = [
                                        ...(data.sectionCustomTabs ?? []),
                                      ];
                                      next[tIdx] = {
                                        ...tab,
                                        items: [...tab.items, ...toAdd],
                                      };
                                      setData({
                                        ...data,
                                        sectionCustomTabs: next,
                                      });
                                    }}
                                    className="text-[11px] font-semibold text-neutral-700 hover:underline dark:text-neutral-300"
                                  >
                                    Select All
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = [
                                        ...(data.sectionCustomTabs ?? []),
                                      ];
                                      next[tIdx] = {
                                        ...tab,
                                        items: tab.items.filter(
                                          (it) => !it.id.startsWith("src-")
                                        ),
                                      };
                                      setData({
                                        ...data,
                                        sectionCustomTabs: next,
                                      });
                                    }}
                                    className="text-[11px] font-medium text-neutral-500 hover:underline"
                                  >
                                    Clear Selected
                                  </button>
                                </div>
                              </div>
                              <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                {sourceItems.map((src) => {
                                  const srcKey = `src-${src.id}`;
                                  const checked = tab.items.some(
                                    (it) => it.id === srcKey
                                  );
                                  return (
                                    <label
                                      key={src.id}
                                      className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-xs transition-colors ${
                                        checked
                                          ? "border-neutral-900 bg-white dark:border-white dark:bg-neutral-950"
                                          : "border-neutral-200 bg-white/60 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950/60"
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={(e) => {
                                          const next = [
                                            ...(data.sectionCustomTabs ?? []),
                                          ];
                                          const nextItems = e.target.checked
                                            ? [
                                                ...tab.items,
                                                { ...src, id: srcKey },
                                              ]
                                            : tab.items.filter(
                                                (it) => it.id !== srcKey
                                              );
                                          next[tIdx] = {
                                            ...tab,
                                            items: nextItems,
                                          };
                                          setData({
                                            ...data,
                                            sectionCustomTabs: next,
                                          });
                                        }}
                                        className="mt-0.5"
                                      />
                                      <span className="min-w-0">
                                        <span className="block truncate font-semibold text-neutral-900 dark:text-white">
                                          {src.title}
                                        </span>
                                        {src.subtitle ? (
                                          <span className="block truncate text-[10px] text-neutral-500">
                                            {src.subtitle}
                                          </span>
                                        ) : null}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                            Tab Cards ({tab.items.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...(data.sectionCustomTabs ?? [])];
                              next[tIdx] = {
                                ...tab,
                                items: [
                                  ...tab.items,
                                  {
                                    id: `tab-item-${Date.now()}`,
                                    title: "New Card",
                                    subtitle: "",
                                    badge: "",
                                    description: "",
                                    tags: [],
                                    linkUrl: null,
                                    linkLabel: null,
                                  },
                                ],
                              };
                              setData({ ...data, sectionCustomTabs: next });
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-neutral-300 px-2.5 py-1 text-[11px] font-semibold text-neutral-800 hover:border-neutral-900 dark:border-neutral-700 dark:text-neutral-200"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Add Card
                          </button>
                        </div>

                        {tab.items.map((item, iIdx) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/50"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                                {item.title || `Card ${iIdx + 1}`}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [
                                    ...(data.sectionCustomTabs ?? []),
                                  ];
                                  next[tIdx] = {
                                    ...tab,
                                    items: tab.items.filter(
                                      (_, i) => i !== iIdx
                                    ),
                                  };
                                  setData({ ...data, sectionCustomTabs: next });
                                }}
                                className="text-[11px] font-medium text-rose-600 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                              <Field
                                label="Title"
                                value={item.title}
                                onChange={(v) => {
                                  const next = [
                                    ...(data.sectionCustomTabs ?? []),
                                  ];
                                  const nextItems = [...tab.items];
                                  nextItems[iIdx] = { ...item, title: v };
                                  next[tIdx] = { ...tab, items: nextItems };
                                  setData({ ...data, sectionCustomTabs: next });
                                }}
                              />
                              <Field
                                label="Subtitle"
                                value={item.subtitle ?? ""}
                                onChange={(v) => {
                                  const next = [
                                    ...(data.sectionCustomTabs ?? []),
                                  ];
                                  const nextItems = [...tab.items];
                                  nextItems[iIdx] = { ...item, subtitle: v };
                                  next[tIdx] = { ...tab, items: nextItems };
                                  setData({ ...data, sectionCustomTabs: next });
                                }}
                              />
                              <Field
                                label="Badge"
                                value={item.badge ?? ""}
                                onChange={(v) => {
                                  const next = [
                                    ...(data.sectionCustomTabs ?? []),
                                  ];
                                  const nextItems = [...tab.items];
                                  nextItems[iIdx] = { ...item, badge: v };
                                  next[tIdx] = { ...tab, items: nextItems };
                                  setData({ ...data, sectionCustomTabs: next });
                                }}
                              />
                            </div>
                            <div className="mt-2 space-y-2">
                              <TextAreaField
                                label="Description"
                                rows={2}
                                value={item.description}
                                onChange={(v) => {
                                  const next = [
                                    ...(data.sectionCustomTabs ?? []),
                                  ];
                                  const nextItems = [...tab.items];
                                  nextItems[iIdx] = { ...item, description: v };
                                  next[tIdx] = { ...tab, items: nextItems };
                                  setData({ ...data, sectionCustomTabs: next });
                                }}
                              />
                              <div className="grid gap-2.5 sm:grid-cols-3">
                                <Field
                                  label="Tags (comma-separated)"
                                  value={item.tags.join(", ")}
                                  onChange={(v) => {
                                    const next = [
                                      ...(data.sectionCustomTabs ?? []),
                                    ];
                                    const nextItems = [...tab.items];
                                    nextItems[iIdx] = {
                                      ...item,
                                      tags: parseCommaList(v),
                                    };
                                    next[tIdx] = { ...tab, items: nextItems };
                                    setData({
                                      ...data,
                                      sectionCustomTabs: next,
                                    });
                                  }}
                                />
                                <Field
                                  label="Link Label"
                                  value={item.linkLabel ?? ""}
                                  onChange={(v) => {
                                    const next = [
                                      ...(data.sectionCustomTabs ?? []),
                                    ];
                                    const nextItems = [...tab.items];
                                    nextItems[iIdx] = {
                                      ...item,
                                      linkLabel: v.trim() || null,
                                    };
                                    next[tIdx] = { ...tab, items: nextItems };
                                    setData({
                                      ...data,
                                      sectionCustomTabs: next,
                                    });
                                  }}
                                />
                                <Field
                                  label="Link URL"
                                  value={item.linkUrl ?? ""}
                                  onChange={(v) => {
                                    const next = [
                                      ...(data.sectionCustomTabs ?? []),
                                    ];
                                    const nextItems = [...tab.items];
                                    nextItems[iIdx] = {
                                      ...item,
                                      linkUrl: v.trim() || null,
                                    };
                                    next[tIdx] = { ...tab, items: nextItems };
                                    setData({
                                      ...data,
                                      sectionCustomTabs: next,
                                    });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Custom Sections ({(data.customSections ?? []).length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    customSections: [
                      ...(data.customSections ?? []),
                      {
                        id: `section-${Date.now()}`,
                        eyebrow: "Highlights",
                        title: "Certifications & Publications",
                        description:
                          "Verified certifications, workshops, or custom portfolio highlights.",
                        items: [
                          {
                            id: `item-${Date.now()}`,
                            title: "New Item",
                            subtitle: "Issuer / Organization",
                            badge: "2026",
                            description: "Short description of this item.",
                            tags: ["Tag 1"],
                            linkUrl: null,
                            linkLabel: "View Credential",
                          },
                        ],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Custom Section
              </button>
            </div>

            {(data.customSections ?? []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center dark:border-neutral-700 dark:bg-neutral-950">
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                  No custom sections yet.
                </p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Click &quot;Add Custom Section&quot; to create sections like Certifications, Publications, Volunteering, or Awards.
                </p>
              </div>
            ) : null}

            {(data.customSections ?? []).map((section, sIdx) => (
              <div
                key={section.id}
                className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    {section.title || "Untitled Section"}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        customSections: (data.customSections ?? []).filter(
                          (_, i) => i !== sIdx
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete Section
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Eyebrow Label"
                    value={section.eyebrow}
                    onChange={(v) => {
                      const next = [...(data.customSections ?? [])];
                      next[sIdx] = { ...section, eyebrow: v };
                      setData({ ...data, customSections: next });
                    }}
                  />
                  <Field
                    label="Section Title"
                    value={section.title}
                    onChange={(v) => {
                      const next = [...(data.customSections ?? [])];
                      next[sIdx] = { ...section, title: v };
                      setData({ ...data, customSections: next });
                    }}
                  />
                </div>

                <div className="mt-4">
                  <TextAreaField
                    label="Section Description"
                    rows={2}
                    value={section.description}
                    onChange={(v) => {
                      const next = [...(data.customSections ?? [])];
                      next[sIdx] = { ...section, description: v };
                      setData({ ...data, customSections: next });
                    }}
                  />
                </div>

                {/* Items inside this custom section */}
                <div className="mt-6 border-t border-neutral-100 pt-5 dark:border-neutral-800">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Section Items ({section.items.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(data.customSections ?? [])];
                        next[sIdx] = {
                          ...section,
                          items: [
                            ...section.items,
                            {
                              id: `item-${Date.now()}`,
                              title: "New Item",
                              subtitle: "",
                              badge: "",
                              description: "",
                              tags: [],
                              linkUrl: null,
                              linkLabel: null,
                            },
                          ],
                        };
                        setData({ ...data, customSections: next });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-800 hover:border-neutral-900 dark:border-neutral-700 dark:text-neutral-200"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Add Item
                    </button>
                  </div>

                  <div className="space-y-4">
                    {section.items.map((item, iIdx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-900/50"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                            {item.title || `Item ${iIdx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...(data.customSections ?? [])];
                              next[sIdx] = {
                                ...section,
                                items: section.items.filter(
                                  (_, i) => i !== iIdx
                                ),
                              };
                              setData({ ...data, customSections: next });
                            }}
                            className="text-xs font-medium text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="mt-3 grid gap-3 sm:grid-cols-3">
                          <Field
                            label="Title"
                            value={item.title}
                            onChange={(v) => {
                              const next = [...(data.customSections ?? [])];
                              const nextItems = [...section.items];
                              nextItems[iIdx] = { ...item, title: v };
                              next[sIdx] = { ...section, items: nextItems };
                              setData({ ...data, customSections: next });
                            }}
                          />
                          <Field
                            label="Subtitle (optional)"
                            value={item.subtitle ?? ""}
                            onChange={(v) => {
                              const next = [...(data.customSections ?? [])];
                              const nextItems = [...section.items];
                              nextItems[iIdx] = { ...item, subtitle: v };
                              next[sIdx] = { ...section, items: nextItems };
                              setData({ ...data, customSections: next });
                            }}
                          />
                          <Field
                            label="Badge / Year (optional)"
                            value={item.badge ?? ""}
                            onChange={(v) => {
                              const next = [...(data.customSections ?? [])];
                              const nextItems = [...section.items];
                              nextItems[iIdx] = { ...item, badge: v };
                              next[sIdx] = { ...section, items: nextItems };
                              setData({ ...data, customSections: next });
                            }}
                          />
                        </div>

                        <div className="mt-3 space-y-3">
                          <TextAreaField
                            label="Description"
                            rows={2}
                            value={item.description}
                            onChange={(v) => {
                              const next = [...(data.customSections ?? [])];
                              const nextItems = [...section.items];
                              nextItems[iIdx] = { ...item, description: v };
                              next[sIdx] = { ...section, items: nextItems };
                              setData({ ...data, customSections: next });
                            }}
                          />
                          <div className="grid gap-3 sm:grid-cols-3">
                            <Field
                              label="Tags (comma-separated)"
                              value={item.tags.join(", ")}
                              onChange={(v) => {
                                const next = [...(data.customSections ?? [])];
                                const nextItems = [...section.items];
                                nextItems[iIdx] = {
                                  ...item,
                                  tags: parseCommaList(v),
                                };
                                next[sIdx] = { ...section, items: nextItems };
                                setData({ ...data, customSections: next });
                              }}
                            />
                            <Field
                              label="Link Label (optional)"
                              value={item.linkLabel ?? ""}
                              onChange={(v) => {
                                const next = [...(data.customSections ?? [])];
                                const nextItems = [...section.items];
                                nextItems[iIdx] = {
                                  ...item,
                                  linkLabel: v.trim() || null,
                                };
                                next[sIdx] = { ...section, items: nextItems };
                                setData({ ...data, customSections: next });
                              }}
                            />
                            <Field
                              label="Link URL (optional)"
                              value={item.linkUrl ?? ""}
                              onChange={(v) => {
                                const next = [...(data.customSections ?? [])];
                                const nextItems = [...section.items];
                                nextItems[iIdx] = {
                                  ...item,
                                  linkUrl: v.trim() || null,
                                };
                                next[sIdx] = { ...section, items: nextItems };
                                setData({ ...data, customSections: next });
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
}

function CategoryPicker({
  selected,
  allCategories,
  onChange,
}: {
  selected: string[];
  allCategories: string[];
  onChange: (next: string[]) => void;
}) {
  const [customCategory, setCustomCategory] = useState("");

  const addCustom = () => {
    const trimmed = customCategory.trim();
    if (!trimmed) return;
    if (!selected.includes(trimmed)) {
      onChange([...selected, trimmed]);
    }
    setCustomCategory("");
  };

  const options = Array.from(new Set([...allCategories, ...selected]));

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
        Categories
      </span>
      <div className="flex flex-wrap gap-3">
        {options.map((cat) => {
          const checked = selected.includes(cat);
          return (
            <label
              key={cat}
              className="inline-flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => {
                  const nextCats = e.target.checked
                    ? [...selected, cat]
                    : selected.filter((c) => c !== cat);
                  onChange(nextCats);
                }}
              />
              {cat}
            </label>
          );
        })}
      </div>
      <div className="mt-2.5 flex max-w-xs items-center gap-2">
        <input
          type="text"
          value={customCategory}
          onChange={(e) => setCustomCategory(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add custom category..."
          className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
        />
        <button
          type="button"
          onClick={addCustom}
          className="shrink-0 rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
        >
          Add
        </button>
      </div>
    </div>
  );
}

function formatDateLabel(isoDate: string, fallback: string): string {
  if (!isoDate) return fallback;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const normalized =
    /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      <input
        type="date"
        value={normalized}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
      />
    </label>
  );
}

function parseFlexibleDate(token: string): string {
  const cleaned = token.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;
  if (/^\d{4}$/.test(cleaned)) return `${cleaned}-01-01`;
  const parsed = new Date(`${cleaned} 1`);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}-01`;
  }
  return "";
}

function formatMonthYear(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function DateRangeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const parts = value.split(/\s*[–-]\s*/);
  const startRaw = parts[0] ?? "";
  const endRaw = parts[1] ?? "";
  const isPresent = endRaw.trim().toLowerCase() === "present";

  const startValue = parseFlexibleDate(startRaw);
  const endValue = isPresent ? "" : parseFlexibleDate(endRaw);

  const updateRange = (nextStart: string, nextEnd: string, present: boolean) => {
    const startLabel = nextStart ? formatMonthYear(nextStart) : startRaw.trim();
    const endLabel = present
      ? "Present"
      : nextEnd
      ? formatMonthYear(nextEnd)
      : endRaw.trim();
    if (startLabel && endLabel) {
      onChange(`${startLabel} – ${endLabel}`);
    } else if (startLabel) {
      onChange(startLabel);
    }
  };

  return (
    <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-3 dark:border-neutral-800 dark:bg-neutral-900/40">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
          {label}
        </span>
        <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          Display: {value || "Not set"}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <DateField
          label="Start Date"
          value={startValue}
          onChange={(v) => updateRange(v, endValue, isPresent)}
        />
        <DateField
          label="End Date"
          value={endValue}
          onChange={(v) => updateRange(startValue, v, false)}
        />
        <label className="flex items-end pb-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
          <span className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={isPresent}
              onChange={(e) =>
                updateRange(startValue, endValue, e.target.checked)
              }
            />
            Currently / Present
          </span>
        </label>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  rows,
  onChange,
}: {
  label: string;
  value: string;
  rows: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
      />
    </label>
  );
}
