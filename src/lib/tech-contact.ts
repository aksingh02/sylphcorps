import { clean } from "./contact";

/**
 * Enquiries from the SYLPHCORPS TECHNOLOGIES site (tech.sylphcorps.com).
 *
 * That site is a static export on GitHub Pages, so it has no server of its own;
 * its contact form posts here instead. These lists and rules mirror the form in
 * the sylphcorps-technologies repo (src/lib/site.ts and src/lib/contact.ts):
 * change both together.
 */

export const techProjectTypes = [
  "Website Development",
  "Web Application",
  "Mobile Application",
  "SaaS Development",
  "AI & Automation",
  "Custom Software",
  "Other",
] as const;

export const techBudgets = [
  "Under $5,000",
  "$5,000 – $15,000",
  "$15,000 – $50,000",
  "$50,000+",
  "Not sure yet",
] as const;

export type TechContactInput = {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  description: string;
};

export type TechContactErrors = Partial<Record<keyof TechContactInput, string>>;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

export function normalizeTech(raw: Partial<Record<keyof TechContactInput, unknown>>): TechContactInput {
  return {
    name: clean(raw.name, 100),
    email: clean(raw.email, 254).toLowerCase(),
    company: clean(raw.company, 120),
    projectType: clean(raw.projectType, 60),
    budget: clean(raw.budget, 60),
    description: clean(raw.description, 4000, true),
  };
}

export function validateTech(v: TechContactInput): TechContactErrors {
  const e: TechContactErrors = {};
  if (v.name.length < 2) e.name = "Please enter your full name.";
  if (!EMAIL_RE.test(v.email)) e.email = "Please enter a valid business email.";
  if (!(techProjectTypes as readonly string[]).includes(v.projectType)) e.projectType = "Please choose a project type.";
  if (v.budget && !(techBudgets as readonly string[]).includes(v.budget)) e.budget = "Please choose a budget range.";
  if (v.description.length < 20)
    e.description = "Please share a little more about your project (at least 20 characters).";
  return e;
}
