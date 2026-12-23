"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronDown, ChevronUp, MapPin } from "lucide-react";
import {
  experiences as defaultExperiences,
  type ExperienceItem,
  type SectionCustomTab,
} from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";
import { SectionCustomTabs } from "./SectionCustomTabs";

type ExperienceTab = "work" | "open-source";

function getExperienceKind(item: ExperienceItem): ExperienceTab {
  if (item.kind === "work" || item.kind === "open-source") {
    return item.kind;
  }
  const roleLower = item.role.toLowerCase();
  return roleLower.includes("open source") || roleLower.includes("contributor")
    ? "open-source"
    : "work";
}

export function ExperienceTimeline({
  items = defaultExperiences,
  customTabs = [],
}: {
  items?: ExperienceItem[];
  customTabs?: SectionCustomTab[];
}) {
  const [activeTab, setActiveTab] = useState<ExperienceTab>("work");
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const workItems = useMemo(
    () => items.filter((item) => getExperienceKind(item) === "work"),
    [items]
  );

  const openSourceItems = useMemo(
    () => items.filter((item) => getExperienceKind(item) === "open-source"),
    [items]
  );

  const visibleItems = activeTab === "work" ? workItems : openSourceItems;

  return (
    <section id="experience" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Experience"
          title="Work Experience & Open Source"
          description="Building production OTT automation systems, MCP infrastructure integrations, and full-stack web platforms."
        />

        <SectionCustomTabs defaultLabel="Timeline" customTabs={customTabs}>
          {/* Separate Tabs for Work Experience & Open Source */}
        <div
          role="tablist"
          aria-label="Experience categories"
          className="mb-8 flex flex-wrap gap-2"
        >
          {(
            [
              { id: "work", label: "Work Experience", count: workItems.length },
              {
                id: "open-source",
                label: "Open Source",
                count: openSourceItems.length,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900"
                      : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative pl-6 sm:pl-10">
          {/* Vertical timeline line */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-px bg-gradient-to-b from-neutral-400/70 via-neutral-300/60 to-transparent sm:left-4 dark:from-neutral-600 dark:via-neutral-800"
          />

          <div className="space-y-8">
            {visibleItems.map((item, idx) => {
              const isCollapsed = Boolean(collapsedIds[item.id]);
              return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="relative"
              >
                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] top-6 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 ring-4 ring-[var(--background)] sm:-left-[30px] dark:bg-white"
                />

                <div className="glass-panel rounded-2xl p-6 transition-all duration-300 hover:border-neutral-400 sm:p-8 dark:hover:border-neutral-600">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4">
                      {/* Company logo or monogram */}
                      {item.logoUrl ? (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xs dark:border-neutral-700">
                          <Image
                            src={item.logoUrl}
                            alt={`${item.company} logo`}
                            width={40}
                            height={40}
                            className="h-9 w-9 object-contain"
                          />
                        </div>
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-900 font-mono text-sm font-bold text-white dark:bg-white dark:text-neutral-900">
                          {item.monogram}
                        </div>
                      )}
                      <div>
                        <h3 className="text-lg font-bold text-neutral-900 sm:text-xl dark:text-white">
                          {item.company}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                          {item.role}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 sm:flex-col sm:items-end sm:gap-1.5 dark:text-neutral-400">
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.duration}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.location}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-expanded={!isCollapsed}
                        aria-label={
                          isCollapsed
                            ? `Expand ${item.company} details`
                            : `Collapse ${item.company} details`
                        }
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
                      >
                        {isCollapsed ? (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {!isCollapsed ? (
                      <motion.ul
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                        className="mt-5 space-y-2.5 overflow-hidden border-t border-neutral-200/70 pt-5 text-sm leading-relaxed text-neutral-700 dark:border-neutral-800/80 dark:text-neutral-300"
                      >
                        {item.responsibilities.map((point, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900 dark:bg-white"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </motion.ul>
                    ) : null}
                  </AnimatePresence>
                </div>
              </motion.article>
              );
            })}
          </div>
        </div>
        </SectionCustomTabs>
      </div>
    </section>
  );
}
