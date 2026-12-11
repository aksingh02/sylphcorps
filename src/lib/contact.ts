import { interests } from "./site";

/** Shared, dependency-free validation used by the form and the API route. */

export type ContactInput = {
  name: string;
  email: string;
  interest: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const limits = {
  name: 100,
  email: 254,
  message: 4000,
} as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

/** Trim, drop control characters (keeping newlines in long text) and cap length. */
export function clean(value: unknown, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  const stripped = multiline
    ? value.replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : value.replace(/[\u0000-\u001F\u007F]/g, " ");
  return stripped.trim().slice(0, max);
}

export function normalize(raw: Partial<Record<keyof ContactInput, unknown>>): ContactInput {
  return {
    name: clean(raw.name, limits.name),
    email: clean(raw.email, limits.email).toLowerCase(),
    interest: clean(raw.interest, 60),
    message: clean(raw.message, limits.message, true),
  };
}

export function validate(v: ContactInput): ContactErrors {
  const e: ContactErrors = {};
  if (v.name.length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(v.email)) e.email = "Please enter a valid email address.";
  if (!(interests as readonly string[]).includes(v.interest)) e.interest = "Please choose how you'd like to get involved.";
  if (v.message.length < 10) e.message = "Please write a short message (at least 10 characters).";
  return e;
}
