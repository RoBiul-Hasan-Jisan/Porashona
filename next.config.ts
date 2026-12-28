import type { NextConfig } from "next";
const config: NextConfig = { reactStrictMode: true, poweredByHeader: false, agentRules: false,
  logging: { serverFunctions: false } }; // the dev server would otherwise print sign-in tokens
export default config;
