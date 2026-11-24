import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { SiteHeader } from "@/components/layout/site-header";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Deal Desk · STR Search",
    template: "%s · Deal Desk",
  },
  description:
    "Ranked short-term-rental deals for each client, with the numbers, the reasons, and the deals that were ruled out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-muted/50">
        <SiteHeader />
        <div className="flex flex-1 flex-col lg:flex-row lg:items-start">
          <aside className="flex max-h-72 flex-col overflow-y-auto border-b bg-background lg:sticky lg:top-14 lg:max-h-[calc(100svh-3.5rem)] lg:w-70 lg:shrink-0 lg:self-stretch lg:border-r lg:border-b-0">
            <div className="px-4 pt-5 pb-3">
              <h2 className="text-[15px] font-semibold">Clients</h2>
            </div>
          </aside>
          <main className="min-w-0 flex-1 px-4 pt-6 pb-16 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-270 flex-col gap-5">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
