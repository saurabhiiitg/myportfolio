"use client";

import { motion } from "framer-motion";
import { Award, Code2, ExternalLink, Trophy } from "lucide-react";
import {
  achievementStats as defaultAchievementStats,
  type AchievementStat,
  type SectionCustomTab,
} from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";
import { SectionCustomTabs } from "./SectionCustomTabs";

export function Achievements({
  stats = defaultAchievementStats,
  customTabs = [],
}: {
  stats?: AchievementStat[];
  customTabs?: SectionCustomTab[];
}) {
  return (
    <section id="achievements" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Achievements"
          title="Competitive Programming & Problem Solving"
          description="Algorithmic problem solving across global coding platforms with strong contest rankings."
        />

        <SectionCustomTabs defaultLabel="Stats" customTabs={customTabs}>
        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((stat, idx) => (
            <motion.article
              key={stat.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-blue-500/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white">
                    {idx === 0 ? (
                      <Trophy className="h-5 w-5" aria-hidden="true" />
                    ) : idx === 1 ? (
                      <Award className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Code2 className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-0.5 text-xs font-semibold text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                    {stat.badge}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-semibold text-slate-700 dark:text-slate-300">
                  {stat.platform}
                </h3>
                <p className="mt-1 text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                  {stat.metric}
                </p>

                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {stat.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {stat.profileUrl && stat.profileLabel ? (
                <div className="mt-6 border-t border-slate-200/70 pt-4 dark:border-slate-800/80">
                  <a
                    href={stat.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400"
                  >
                    {stat.profileLabel}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : null}
            </motion.article>
          ))}
        </div>
        </SectionCustomTabs>
      </div>
    </section>
  );
}
