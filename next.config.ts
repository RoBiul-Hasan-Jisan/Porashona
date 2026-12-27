import type { NextConfig } from "next";
const config: NextConfig = { reactStrictMode: true, poweredByHeader: false,
  logging: { serverFunctions: false } }; // the dev server would otherwise print sign-in tokens
export default config;
