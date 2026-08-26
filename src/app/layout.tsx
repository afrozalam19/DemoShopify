import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FloatingAIWidget } from "@/components/ai/FloatingAIWidget";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { AppProviders } from "@/components/providers/AppProviders";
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
  title: "Lifting365 — AI Product Search",
  description:
    "Find the right lifting equipment in seconds with Lifting365's AI product-search assistant.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-surface text-graphite">
        <AppProviders>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingAIWidget />
        </AppProviders>
      </body>
    </html>
  );
}
