import type { NextConfig } from "next";

const config: NextConfig = {
  // Chromium runs inside the capture function; keep it out of the bundle and ship its binary.
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: { "/api/capture": ["./node_modules/@sparticuz/chromium/bin/**"] },
};
export default config;
