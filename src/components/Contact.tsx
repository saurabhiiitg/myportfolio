"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";
import {
  personalInfo as defaultPersonalInfo,
  type SectionCustomTab,
} from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";
import { SectionCustomTabs } from "./SectionCustomTabs";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function Contact({
  personal = defaultPersonalInfo,
  customTabs = [],
}: {
  personal?: typeof defaultPersonalInfo;
  customTabs?: SectionCustomTab[];
}) {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "info" | "error";
    text: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const buildMailtoUrl = () => {
    const subject = encodeURIComponent(
      form.subject.trim() || `Portfolio Inquiry from ${form.name.trim()}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`
    );
    return `mailto:${personal.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      setFeedback({
        type: "error",
        text: "Please complete all fields before sending your message.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        sent?: boolean;
        configured?: boolean;
        error?: string;
      };

      if (response.ok && data.sent) {
        setFeedback({
          type: "success",
          text: "Your message has been delivered. Thank you for reaching out!",
        });
        setForm({ name: "", email: "", subject: "", message: "" });
      } else if (response.ok && data.configured === false) {
        const mailtoUrl = buildMailtoUrl();
        window.location.href = mailtoUrl;
        setFeedback({
          type: "info",
          text: "Email service is not configured on the server. Opening your default mail client to send directly to deepsaurabh4362@gmail.com.",
        });
      } else {
        setFeedback({
          type: "error",
          text:
            data.error ||
            "Unable to send message right now. You can email me directly at deepsaurabh4362@gmail.com.",
        });
      }
    } catch {
      const mailtoUrl = buildMailtoUrl();
      window.location.href = mailtoUrl;
      setFeedback({
        type: "info",
        text: "Opening your email client to send your message directly to deepsaurabh4362@gmail.com.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Contact"
          title="Let's Build Something Great Together."
          description="I'm always interested in connecting with developers, engineers, and people building innovative technology. Feel free to reach out for collaborations, engineering discussions, or professional opportunities."
        />

        <SectionCustomTabs defaultLabel="Contact" customTabs={customTabs}>
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45 }}
            className="space-y-5 lg:col-span-5"
          >
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-semibold tracking-wider text-slate-900 uppercase dark:text-white">
                Direct Channels
              </h3>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-900/60">
                  <div className="flex min-w-0 items-center gap-3">
                    <Mail
                      className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${personal.email}`}
                      className="truncate text-sm font-medium text-slate-800 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
                    >
                      {personal.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-900/60">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {personal.location}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <a
                  href={personal.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-500/50 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-blue-400"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  LinkedIn
                </a>
                <a
                  href={personal.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-500/50 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-blue-400"
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub
                </a>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-white dark:focus:border-blue-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-white dark:focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder="Project collaboration, role, or discussion"
                  className="w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-white dark:focus:border-blue-400"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Tell me about your idea, team, or opportunity..."
                  className="w-full resize-y rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-white dark:focus:border-blue-400"
                />
              </div>

              {feedback ? (
                <p
                  role="status"
                  className={`rounded-xl border px-4 py-2.5 text-xs ${
                    feedback.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : feedback.type === "info"
                      ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {feedback.text}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </motion.div>
        </div>
        </SectionCustomTabs>
      </div>
    </section>
  );
}
