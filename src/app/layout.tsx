import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ScrollProvider } from "@/components/layout/ScrollProvider";
import { TeamThemeProvider } from "@/components/layout/TeamThemeContext";
import { ScrollProgressBar } from "@/components/layout/ScrollProgressBar";
import { Navbar } from "@/components/layout/Navbar";
import { TeamSidebar } from "@/components/layout/TeamSidebar";
import { ChaptersSidebar } from "@/components/layout/ChaptersSidebar";
import { InstagramModal } from "@/components/ui/InstagramModal";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PITWALL — The Complete Formula 1 Guide",
  description:
    "A cinematic, scroll-driven Formula 1 encyclopedia: 3D car anatomy, team liveries, steering wheel telemetry, tires, circuits, live standings, and history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#050505] text-[#f5f5f7] antialiased selection:bg-[var(--accent-f1)] selection:text-white">
        <TeamThemeProvider>
          <ScrollProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--accent-f1)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
              Skip to main content
            </a>
            <ScrollProgressBar />
            <Navbar />
            <ChaptersSidebar />
            <TeamSidebar />
            <InstagramModal />
            <main id="main-content">{children}</main>
          </ScrollProvider>
        </TeamThemeProvider>
      </body>
    </html>
  );
}
