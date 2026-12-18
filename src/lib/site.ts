/**
 * The public address: set by hand, else Vercel's production address (provided at build and run
 * time), else localhost.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
/** The public repository: source, issues and corrections. */
export const repoUrl = "https://github.com/SAFIR-abdelaali/DataPath";
