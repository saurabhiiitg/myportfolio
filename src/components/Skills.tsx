"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  skillCategories as defaultSkillCategories,
  type SectionCustomTab,
  type SkillCategory,
} from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";
import { SectionCustomTabs } from "./SectionCustomTabs";
//a

export function Skills({
  categories = defaultSkillCategories,
  customTabs = [],
}: {
  categories?: SkillCategory[];
  customTabs?: SectionCustomTab[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const visibleCategories =
    selectedCategory === "all"
      ? categories
      : categories.filter((cat) => cat.id === selectedCategory);

  return (
    <section id="skills" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Technical Skills"
          title="Technologies & Engineering Stack"
          description="Grouped across languages, full-stack frameworks, cloud infrastructure, generative AI, and browser automation."
        />

        <SectionCustomTabs defaultLabel="Skills" customTabs={customTabs}>
        {/* Interactive filter bar */}
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="mb-8 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              selectedCategory === "all"
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Category cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCategories.map((category) => (
            <motion.div
              key={category.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.35 }}
              className="glass-panel rounded-2xl p-5"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {category.label}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-300 dark:hover:border-blue-400/40 dark:hover:text-blue-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
        </SectionCustomTabs>
      </div>
    </section>
  );
}
