import type { NextConfig } from "next";

import { withEve } from "eve/next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@workspace/answer", "@workspace/db", "@workspace/ui"],
};

export default withEve(nextConfig, { eveRoot: "../agent" });
