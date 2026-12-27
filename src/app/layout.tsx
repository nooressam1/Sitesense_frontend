import type { Metadata } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import Image from "next/image";
import { getSiteUrl } from "@/lib/site-url";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();
const SITE_TITLE = "SiteSense — Website SEO, Accessibility & Performance Auditor";
const SITE_DESCRIPTION =
  "Audit any website for SEO, accessibility, Core Web Vitals performance, and design issues with clear, actionable fixes.";

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s | SiteSense",
  },
  description: SITE_DESCRIPTION,
  ...(siteUrl ? { metadataBase: siteUrl } : {}),
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    siteName: "SiteSense",
    ...(siteUrl
      ? {
          images: [
            {
              url: "/logo.png",
              alt: "SiteSense logo",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-50">
        <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden">
          <Image
            src="/bg.jpg"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            quality={75}
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
