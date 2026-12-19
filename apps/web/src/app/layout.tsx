import "@workspace/ui/globals.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import localFont from "next/font/local";

import { AppShell } from "@/components/app-shell";
import { ThemeProvider, themeColors } from "@/components/theme";
import { accountOrSignedOut } from "@/features/auth/server";

const inter = localFont({
  src: "../../node_modules/inter-ui/variable-latin/InterVariable-subset.woff2",
  variable: "--font-inter",
  weight: "400 700",
});

export const metadata: Metadata = {
  title: "Historica",
  description: "A history project for the Burn The Chat hackathon.",
  icons: { icon: "/historica.svg" },
  openGraph: {
    title: "Historica",
    description: "A history project for the Burn The Chat hackathon.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: themeColors.dark,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: {
  readonly children: ReactNode;
}): Promise<ReactNode> {
  const account = await accountOrSignedOut();

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <AppShell account={account}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
