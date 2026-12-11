import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { family, nameVariants, site, terms } from "@/lib/site";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

const title = `${site.name} (Sylph Corps) — Guardians of Nature`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · SylphCorps` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  keywords: [
    ...nameVariants,
    "Sylph",
    "Corps",
    "Sylph meaning",
    "Corps meaning",
    "SylphCorps meaning",
    "what is a sylph",
    "spirit of air",
    "guardians of nature",
    "protect nature",
    "save nature",
    "environment",
    "biodiversity",
    "clean air",
    "clean rivers",
    "ocean conservation",
    "forest conservation",
    "wildlife protection",
    "mountains",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title,
    description: site.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description: site.description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "environment",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EEF6F3" },
    { media: "(prefers-color-scheme: dark)", color: "#061619" },
  ],
  colorScheme: "light dark",
};

/** Applies the saved or system theme before first paint, so there is no flash. */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

const org = `${site.url}/#organization`;

/**
 * Structured data that tells search engines who SylphCorps is, every way the
 * name is written, and what the words Sylph, Corps and SylphCorps mean.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "NGO"],
      "@id": org,
      name: site.name,
      alternateName: nameVariants.filter((n) => n !== site.name),
      url: site.url,
      email: site.email,
      slogan: site.tagline,
      description: site.description,
      logo: `${site.url}/brand/sylphcorps-logo.png`,
      image: `${site.url}/opengraph-image`,
      knowsAbout: ["Nature conservation", "Biodiversity", "Clean air", "Rivers and water", "Oceans", "Mountains", "Forests", "Wildlife", "Environmental awareness"],
      subOrganization: family.map((b) => ({ "@id": `${b.url}/#organization` })),
      subjectOf: { "@id": `${site.url}/meaning#glossary` },
    },
    ...family.map((b) => ({
      "@type": "Organization",
      "@id": `${b.url}/#organization`,
      name: b.name,
      url: b.url,
      parentOrganization: { "@id": org },
    })),
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      alternateName: nameVariants.filter((n) => n !== site.name),
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": org },
    },
    {
      "@type": "DefinedTermSet",
      "@id": `${site.url}/meaning#glossary`,
      name: "The meaning of SylphCorps",
      url: `${site.url}/meaning`,
      hasDefinedTerm: terms.map((t) => ({
        "@type": "DefinedTerm",
        "@id": `${site.url}/meaning/${t.slug}#term`,
        name: t.word,
        description: t.short,
        url: `${site.url}/meaning/${t.slug}`,
      })),
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${jost.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
