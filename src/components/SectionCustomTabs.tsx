"use client";

import { useState, type ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import type { SectionCustomTab } from "@/data/portfolio";

interface SectionCustomTabsProps {
  defaultLabel: string;
  customTabs?: SectionCustomTab[];
  children: ReactNode;
}

export function SectionCustomTabs({
  defaultLabel,
  customTabs = [],
  children,
}: SectionCustomTabsProps) {
  const [activeTabId, setActiveTabId] = useState<string>("default");

  if (customTabs.length === 0) {
    return <>{children}</>;
  }

  const activeCustomTab = customTabs.find((tab) => tab.id === activeTabId);

  return (
    <div>
      <div
        role="tablist"
        aria-label={`${defaultLabel} tabs`}
        className="mb-8 flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTabId === "default"}
          onClick={() => setActiveTabId("default")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
            activeTabId === "default"
              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
          }`}
        >
          {defaultLabel}
        </button>
        {customTabs.map((tab) => {
          const active = activeTabId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTabId(tab.id)}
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

      {activeCustomTab ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activeCustomTab.items.map((item) => (
            <article
              key={item.id}
              className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-neutral-400 dark:hover:border-neutral-600"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                    {item.title}
                  </h3>
                  {item.badge ? (
                    <span className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                      {item.badge}
                    </span>
                  ) : null}
                </div>

                {item.subtitle ? (
                  <p className="mt-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {item.subtitle}
                  </p>
                ) : null}

                <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {item.description}
                </p>
              </div>

              <div className="mt-4">
                {item.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                {item.linkUrl ? (
                  <div className="mt-4 border-t border-neutral-100 pt-3 dark:border-neutral-800">
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:underline dark:text-white"
                    >
                      {item.linkLabel || "View Details"}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
