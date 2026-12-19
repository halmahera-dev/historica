import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DesignSystem } from "@/features/design-system/design-system";

export const metadata: Metadata = {
  title: "Design system | Historica",
  robots: { index: false },
};

export default function Page(): ReactNode {
  return <DesignSystem />;
}
