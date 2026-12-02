import { CookieOptions } from "express";

/**
 * Resolves the cookie domain safely for both local and production environments.
 */
const resolveCookieDomain = (): string | undefined => {
  let domain = process.env.COOKIE_DOMAIN || (process.env as any)["COOKIE_DOMAIN-"] || "";
  domain = domain.trim();

  // If running locally, empty, or localhost, do NOT set domain attribute (browser will bind to host)
  if (!domain || domain === "localhost" || domain.includes("localhost")) {
    return undefined;
  }

  // Prepend leading dot if not already present for cross-subdomain sharing (.myhealthcarelive.in)
  if (!domain.startsWith(".")) {
    domain = `.${domain}`;
  }

  return domain;
};

/**
 * Standardized cookie options for production and cross-site/subdomain auth.
 */
export const getCookieOptions = (maxAge?: number): CookieOptions => {
  const defaultMaxAge = parseInt(process.env.MAX_AGE || "604800000", 10);
  const sameSiteEnv = process.env.COOKIE_SAME_SITE?.toLowerCase();
  const sameSite: "none" | "lax" | "strict" =
    sameSiteEnv === "lax" || sameSiteEnv === "strict" ? sameSiteEnv : "none";

  const domain = resolveCookieDomain();

  const options: CookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE !== "false", // secure by default for HTTPS
    sameSite: sameSite,
    maxAge: maxAge !== undefined ? maxAge : defaultMaxAge,
    path: "/",
  };

  if (domain) {
    options.domain = domain;
  }

  // Partitioned cookies (CHIPS) support for modern browsers
  // NOTE: According to RFC specifications, Partitioned MUST only be set with Secure
  if (options.secure && (process.env.COOKIE_PARTITIONED === "true" || (process.env.NODE_ENV === "production" && options.sameSite === "none"))) {
    (options as any).partitioned = true;
  }

  return options;
};

/**
 * Standardized clear-cookie options matching getCookieOptions attributes.
 */
export const getClearCookieOptions = (): CookieOptions => {
  const sameSiteEnv = process.env.COOKIE_SAME_SITE?.toLowerCase();
  const sameSite: "none" | "lax" | "strict" =
    sameSiteEnv === "lax" || sameSiteEnv === "strict" ? sameSiteEnv : "none";

  const domain = resolveCookieDomain();

  const options: CookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE !== "false",
    sameSite: sameSite,
    path: "/",
  };

  if (domain) {
    options.domain = domain;
  }

  if (options.secure && (process.env.COOKIE_PARTITIONED === "true" || (process.env.NODE_ENV === "production" && options.sameSite === "none"))) {
    (options as any).partitioned = true;
  }

  return options;
};
