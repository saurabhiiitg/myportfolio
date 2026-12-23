"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, Mail, Terminal } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";
import { heroContent as defaultHeroContent, personalInfo as defaultPersonalInfo } from "@/data/portfolio";

const HERO_BOLD_PHRASES = [
  "Sony Pictures Networks India (SonyLIV)",
  "Sony Pictures Networks India",
];

function renderBoldBrand(text: string) {
  const matched = HERO_BOLD_PHRASES.find((p) => text.includes(p));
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

interface HeroProps {
  personal?: typeof defaultPersonalInfo;
  hero?: typeof defaultHeroContent;
}

export function Hero({
  personal = defaultPersonalInfo,
  hero = defaultHeroContent,
}: HeroProps) {
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);
  const [checkingResume, setCheckingResume] = useState(false);

  const handleResumeDownload = async () => {
    setResumeNotice(null);
    setCheckingResume(true);
    try {
      const response = await fetch(personal.resumePath, { method: "HEAD" });
      if (response.ok) {
        const link = document.createElement("a");
        link.href = personal.resumePath;
        link.download = "Saurabh_Kumar_Resume.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setResumeNotice(
          "Resume PDF is not uploaded yet. Add your file at public/resume.pdf to enable direct download."
        );
      }
    } catch {
      setResumeNotice(
        "Unable to access /resume.pdf right now. Please add your PDF to public/resume.pdf or reach out via email."
      );
    } finally {
      setCheckingResume(false);
    }
  };

  return (
    <section
      id="home"
      className="relative border-b border-neutral-100 bg-white pb-16 pt-12 sm:pb-20 sm:pt-16 dark:border-neutral-900 dark:bg-[#0a0a0b]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="max-w-3xl"
        >
          {/* Circular abstract developer monogram + availability */}
          <div className="flex flex-wrap items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full border border-neutral-200 bg-neutral-900 text-white shadow-sm dark:border-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              <Terminal className="h-7 w-7" />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {personal.availabilityText}
            </div>
          </div>

          <h1 className="mt-7 text-3xl font-bold tracking-tight text-neutral-900 sm:text-5xl dark:text-white">
            Hi, I&apos;m {personal.name}
          </h1>

          <p className="mt-2 text-lg font-medium text-neutral-800 sm:text-xl dark:text-neutral-200">
            {hero.headline}
          </p>

          <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
            {hero.intro}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            {renderBoldBrand(hero.supporting)}
          </p>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              View My Work
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleResumeDownload}
              disabled={checkingResume}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-800 transition-colors hover:border-neutral-900 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {checkingResume ? "Checking..." : "Download Resume"}
            </button>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-5 py-2.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Contact Me
            </a>

            <div className="ml-1 flex items-center gap-2">
              <a
                href={personal.social.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Saurabh Kumar on GitHub"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href={personal.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Saurabh Kumar on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {resumeNotice ? (
            <p
              role="status"
              className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
            >
              {resumeNotice}
            </p>
          ) : null}
        </motion.div>
      </div>
    </section>
  );
}
