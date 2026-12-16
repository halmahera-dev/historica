"use client";

import type { ReactNode } from "react";

import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect } from "react";

import { Button } from "@workspace/ui/components/button";

/** The browser bar takes the page color. These match `--background` in globals.css. */
export const themeColors = { light: "#f2f1ed", dark: "#08090a" } as const;

function ThemeColor(): null {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", themeColors[resolvedTheme === "light" ? "light" : "dark"]);
  }, [resolvedTheme]);

  return null;
}

export function ThemeProvider({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <ThemeColor />
      {children}
    </NextThemesProvider>
  );
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export function ThemeToggle(): ReactNode {
  const { resolvedTheme, setTheme } = useTheme();
  const toggle = (): void => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const modified = event.metaKey || event.ctrlKey || event.altKey || event.repeat;
      if (event.code === "KeyD" && event.shiftKey && !modified && !isTyping(event.target)) {
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Button variant="ghost" size="icon-sm" aria-label="Toggle theme (Shift+D)" onClick={toggle}>
      <HugeiconsIcon icon={Moon02Icon} strokeWidth={1.8} className="dark:hidden" />
      <HugeiconsIcon icon={Sun03Icon} strokeWidth={1.8} className="hidden dark:block" />
    </Button>
  );
}
