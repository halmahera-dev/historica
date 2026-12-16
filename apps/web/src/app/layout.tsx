import "@workspace/ui/globals.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";

import { AppShell } from "@/components/app-shell";
import { ThemeProvider, themeColors } from "@/components/theme";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "400 700",
});

export const metadata: Metadata = {
  title: "Saga",
  description: "A history project for the Burn The Chat hackathon.",
  icons: { icon: "/saga.svg" },
};

export const viewport: Viewport = {
  themeColor: themeColors.dark,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <html lang="en" className={`${inter.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
