"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Briefcase, MapPin, Sparkles } from "lucide-react";
import {
  aboutContent as defaultAboutContent,
  personalInfo as defaultPersonalInfo,
  type SectionCustomTab,
} from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";
import { SectionCustomTabs } from "./SectionCustomTabs";

interface AboutProps {
  about?: typeof defaultAboutContent;
  personal?: typeof defaultPersonalInfo;
  customTabs?: SectionCustomTab[];
}

const BOLD_PHRASES = [
  "Sony Pictures Networks India (SonyLIV)",
  "Sony Pictures Networks India",
];

function renderParagraphWithBold(text: string) {
  const matched = BOLD_PHRASES.find((phrase) => text.includes(phrase));
  if (!matched) return text;
  const parts = text.split(matched);
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 ? (
        <strong className="font-bold text-neutral-900 dark:text-white">
          {matched}
        </strong>
      ) : null}
    </span>
  ));
}

export function About({
  about = defaultAboutContent,
  personal = defaultPersonalInfo,
  customTabs = [],
}: AboutProps) {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About Me"
          title="Engineering Scalable Systems with Precision"
          description="Computer Science graduate from IIIT Gwalior focused on full-stack architecture, cloud infrastructure, and developer tooling."
        />

        <SectionCustomTabs defaultLabel="Overview" customTabs={customTabs}>
          <div className="grid gap-8 lg:grid-cols-12">
          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45 }}
            className="glass-panel space-y-4 rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            {about.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="text-base leading-relaxed text-slate-700 dark:text-slate-300"
              >
                {renderParagraphWithBold(paragraph)}
              </p>
            ))}
          </motion.div>

          {/* Compact summary + Education */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex flex-col gap-5 lg:col-span-5"
          >
            {/* Education Card */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xs dark:border-neutral-700">
                  <Image
                    src="/iiit-gwalior-logo.png"
                    alt="Indian Institute of Information Technology Gwalior logo"
                    width={40}
                    height={40}
                    className="h-9 w-9 object-contain"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                    Education
                  </p>
                  <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                    {personal.education.institution}
                  </h3>
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                {personal.education.degree}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                {personal.education.duration}
              </p>
            </div>

            {/* Compact Professional Summary */}
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-semibold tracking-wider text-slate-900 uppercase dark:text-white">
                Professional Snapshot
              </h3>
              <dl className="mt-4 space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <Briefcase
                    className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Current Role
                    </dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-200">
                      SDE Intern at{" "}
                      <strong className="font-bold text-neutral-900 dark:text-white">
                        Sony Pictures Networks India (SonyLIV)
                      </strong>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Location
                    </dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-200">
                      {personal.location}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Core Interests
                    </dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-200">
                      Backend Engineering, Distributed Systems, Cloud, Dev
                      Tooling, GenAI
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </motion.div>
          </div>
        </SectionCustomTabs>
      </div>
    </section>
  );
}
