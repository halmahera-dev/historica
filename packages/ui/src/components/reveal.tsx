"use client";

import * as React from "react";

import { cn } from "@workspace/ui/lib/utils";

function Reveal({ className, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || element.dataset.reveal === "shown") return undefined;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return undefined;

    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={cn("blur-in-view", className)} {...props} />;
}

export { Reveal };
