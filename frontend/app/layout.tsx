import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ClientSidebar } from "@/components/clients/client-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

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
      <body className="min-h-full bg-muted/50">
        <Toaster>
          <TooltipProvider>
            <SidebarProvider
              className="flex-col [--header-height:calc(--spacing(14))]"
              style={{ "--sidebar-width": "17.5rem" } as React.CSSProperties}
            >
              <SiteHeader />
              <div className="flex flex-1">
                <ClientSidebar />
                <SidebarInset className="bg-transparent">
                  <div className="mx-auto flex w-full max-w-270 flex-col gap-5 px-4 pt-6 pb-16 sm:px-6 lg:px-8">
                    {children}
                  </div>
                </SidebarInset>
              </div>
            </SidebarProvider>
          </TooltipProvider>
        </Toaster>
      </body>
    </html>
  );
}
