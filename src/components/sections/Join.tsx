"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Leaf, Loader2, Mail } from "lucide-react";
import { interests, site } from "@/lib/site";
import { limits, normalize, validate, type ContactErrors, type ContactInput } from "@/lib/contact";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import SceneImage from "@/components/visuals/SceneImage";
import LeafField from "@/components/visuals/LeafField";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string; offerEmail?: boolean };

const empty: ContactInput = { name: "", email: "", interest: "", message: "" };

function Field({
  id,
  label,
  error,
  optional,
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-sm text-fg/90">
        {label}
        {optional && <span className="text-xs text-dim">Optional</span>}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            className="mt-2 text-xs text-red-700 dark:text-red-300"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Contact() {
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const set = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(normalize(next)));
  };
  const blur = (k: keyof ContactInput) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(normalize(values)));
  };
  const err = (k: keyof ContactInput) => (touched[k] ? errors[k] : undefined);
  const a11y = (k: keyof ContactInput) => ({
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `${k}-error` : undefined,
  });

  const mailtoHref = () => {
    const v = normalize(values);
    const body = `Name: ${v.name}\nInterest: ${v.interest}\n\n${v.message}`;
    return `mailto:${site.email}?subject=${encodeURIComponent(`Join the Corps: ${v.interest || "Hello"}`)}&body=${encodeURIComponent(body)}`;
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = normalize(values);
    const found = validate(v);
    setErrors(found);
    setTouched({ name: true, email: true, interest: true, message: true });
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    const honeypot = (formRef.current?.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, website: honeypot, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: ContactErrors };
      if (res.ok && data.ok) {
        setStatus({ kind: "sent" });
        setValues(empty);
        setTouched({});
        return;
      }
      if (data.error === "invalid" && data.fields) {
        setErrors(data.fields);
        setStatus({ kind: "idle" });
        return;
      }
      const messages: Record<string, string> = {
        not_configured:
          "Our online form isn't connected to our inbox yet, so your message was not sent. Please email us directly — it only takes a moment.",
        rate_limited: "You've sent several messages in a short time. Please wait a few minutes, or email us directly.",
        delivery_failed: "We couldn't deliver your message just now. Please try again shortly, or email us directly.",
        rejected: "Your message couldn't be accepted. Please wait a few seconds and try again, or email us directly.",
      };
      setStatus({
        kind: "error",
        message: messages[data.error ?? ""] ?? "Something went wrong. Please try again, or email us directly.",
        offerEmail: true,
      });
    } catch {
      setStatus({
        kind: "error",
        message: "We couldn't reach our server. Check your connection and try again, or email us directly.",
        offerEmail: true,
      });
    }
  }

  return (
    <section id="join" aria-labelledby="join-title" className="relative">
      <div className="grid lg:grid-cols-2">
        {/* A window onto the world we are guarding */}
        <div className="relative">
          <div className="relative h-[68svh] overflow-hidden lg:sticky lg:top-0 lg:h-svh">
            <SceneImage scene="join" focus="50% 40%" sizes="(min-width:1024px) 50vw, 100vw" imgClassName="ken-burns" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
            <LeafField density={0.35} />
            <div className="absolute inset-x-0 bottom-0 p-8 text-white md:p-12">
              <p className="font-display text-[clamp(2.6rem,5vw,4.8rem)] font-medium italic leading-[0.95] tracking-[-0.02em]">
                A living Earth,
                <br />
                for every
                <br />
                <span className="text-[rgb(190_240_160)]">living being.</span>
              </p>
              <a href={`mailto:${site.email}`} className="mt-6 inline-flex items-center gap-2 text-sm text-white/85 hover:text-white">
                <Mail aria-hidden className="h-4 w-4" /> {site.email}
              </a>
            </div>
          </div>
        </div>

        <div className="px-5 py-20 md:px-12 md:py-28 lg:px-16 xl:px-24">
          <p className="mb-6 text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">Join the Corps</p>
            <RevealText
              as="h2"
              id="join-title"
              text="Become a guardian of nature."
              highlight={["nature"]}
              className="font-display text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em]"
            />
            <Reveal delay={0.1}>
              <RevealText
                as="p"
                mode="fade"
                delay={0.15}
                className="mt-8 max-w-md leading-relaxed text-muted"
                text="Want to volunteer, partner with us, or share an idea for cleaner rivers, greener hills or safer homes for wildlife? Leave a note and we'll reply by email. Prefer to write directly? Our inbox is open."
              />
            </Reveal>
          <div className="mt-10 rounded-[1.75rem] bg-ink-2/70 p-6 backdrop-blur md:p-9">

              <AnimatePresence mode="wait">
                {status.kind === "sent" ? (
                  <motion.div
                    key="sent"
                    role="status"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[28rem] flex-col items-center justify-center text-center"
                  >
                    <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan to-accent text-white dark:text-ink">
                      <Check aria-hidden className="h-7 w-7" />
                    </span>
                    <h3 className="font-display text-3xl font-medium tracking-tight">Message received.</h3>
                    <p className="mt-3 max-w-sm text-muted">
                      Thank you for joining the cause. We&apos;ll read your note and reply to your email.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        startedAt.current = Date.now();
                        setStatus({ kind: "idle" });
                      }}
                      className="mt-8 text-sm text-fg underline underline-offset-4"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    ref={formRef}
                    onSubmit={onSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid gap-5 md:grid-cols-2"
                    aria-describedby="form-note"
                  >
                    <Field id="name" label="Your Name" error={err("name")}>
                      <input
                        id="name"
                        name="name"
                        className="field"
                        autoComplete="name"
                        maxLength={limits.name}
                        value={values.name}
                        onChange={set("name")}
                        onBlur={blur("name")}
                        required
                        {...a11y("name")}
                      />
                    </Field>
                    <Field id="email" label="Email" error={err("email")}>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        inputMode="email"
                        className="field"
                        autoComplete="email"
                        maxLength={limits.email}
                        value={values.email}
                        onChange={set("email")}
                        onBlur={blur("email")}
                        required
                        {...a11y("email")}
                      />
                    </Field>
                    <Field id="interest" label="How would you like to help?" error={err("interest")} className="md:col-span-2">
                      <div id="interest" role="radiogroup" aria-label="How would you like to help?" className="flex flex-wrap gap-2" tabIndex={-1}>
                        {interests.map((t) => {
                          const checked = values.interest === t;
                          return (
                            <label
                              key={t}
                              className={`cursor-pointer soft-chip rounded-full px-4 py-2 text-sm transition-all duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                                checked ? "btn-soft btn-air !text-white dark:!text-ink" : "text-muted hover:text-fg"
                              }`}
                            >
                              <input
                                type="radio"
                                name="interest"
                                value={t}
                                checked={checked}
                                onChange={set("interest")}
                                onBlur={blur("interest")}
                                className="sr-only"
                              />
                              {t}
                            </label>
                          );
                        })}
                      </div>
                    </Field>
                    <Field id="message" label="Your message" error={err("message")} className="md:col-span-2">
                      <textarea
                        id="message"
                        name="message"
                        rows={6}
                        className="field resize-y"
                        maxLength={limits.message}
                        placeholder="Tell us where you are, how you'd like to help, or an idea for helping nature."
                        value={values.message}
                        onChange={set("message")}
                        onBlur={blur("message")}
                        required
                        {...a11y("message")}
                      />
                      <p className="mt-1.5 text-right text-xs tabular-nums text-dim">
                        {values.message.length}/{limits.message}
                      </p>
                    </Field>

                    {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
                    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <label htmlFor="website">Website</label>
                      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                    </div>

                    <AnimatePresence>
                      {status.kind === "error" && (
                        <motion.div
                          role="alert"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden md:col-span-2"
                        >
                          <div className="soft-card rounded-xl bg-ink-2 p-4 text-sm text-fg">
                            <p>{status.message}</p>
                            {status.offerEmail && (
                              <a href={mailtoHref()} className="mt-2 inline-flex items-center gap-1.5 font-medium text-fg underline underline-offset-4">
                                Email {site.email} with your details
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex flex-col-reverse items-start gap-4 pt-2 md:col-span-2 md:flex-row md:items-center md:justify-between">
                      <p id="form-note" className="max-w-xs text-xs leading-relaxed text-dim">
                        We use your details only to reply to your message. See our{" "}
                        <a href="/privacy" className="underline underline-offset-2 hover:text-fg">
                          privacy policy
                        </a>
                        .
                      </p>
                        <button
                          type="submit"
                          disabled={status.kind === "sending"}
                          className="group inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap btn-soft btn-air rounded-full px-7 text-sm font-medium disabled:opacity-70"
                        >
                          {status.kind === "sending" ? (
                            <>
                              <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Sending…
                            </>
                          ) : (
                            <>
                              <Leaf aria-hidden className="h-4 w-4" /> Send to the Corps
                            </>
                          )}
                        </button>
                    </div>
                    <p aria-live="polite" className="sr-only">
                      {status.kind === "sending" ? "Sending your message" : ""}
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
