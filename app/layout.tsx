import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Activity } from "./activity";

import { site } from "./content/portfolio";

const productionUrl = site.url;
const title = "Sheikh Suhel Ahmed | Data & Business Analytics";
const description = "North South University BBA student completing his third semester. Explore Excel case studies, SQL queries, statistical charts and downloadable project files.";
const openGraphImageUrl = `${productionUrl}/og.png`;

export const metadata: Metadata = {
  metadataBase: new URL(productionUrl),
  title,
  description,
  alternates: {
    canonical: productionUrl,
  },
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: productionUrl,
    images: [{ url: openGraphImageUrl, width: 1200, height: 630, alt: "Sheikh Suhel Ahmed portfolio" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [openGraphImageUrl],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#07111f" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Sheikh Suhel Ahmed",
          url: site.url,
          image: site.url + site.portrait,
          sameAs: [site.linkedin],
          affiliation: { "@type": "CollegeOrUniversity", name: "North South University" },
          knowsAbout: ["Microsoft Excel", "SQL", "Data analysis", "Business analytics"],
        }) }} />
        {children}
        <Activity />
      </body>
    </html>
  );
}
