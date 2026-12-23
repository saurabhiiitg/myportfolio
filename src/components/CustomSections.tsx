"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import type { CustomSection } from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";

export function CustomSections({
  sections = [],
}: {
  sections?: CustomSection[];
}) {
  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((section) => (
        <section
          key={section.id}
          id={`custom-${section.id}`}
          className="py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={section.eyebrow || "Highlight"}
              title={section.title}
              description={section.description || undefined}
            />

            {section.items.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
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
                  </motion.article>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ))}
    </>
  );
}
