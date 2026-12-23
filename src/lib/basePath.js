/**
 * Returns the Next.js application base path from .env (NEXT_PUBLIC_BASE_PATH_URL).
 * Used strictly for resolving Next.js public static files (/config.json, language files, logos).
 * All backend API base URLs and endpoints are maintained in public/config.json.
 */
export function getBasePath() {
    if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_BASE_PATH_URL !== undefined) {
      return process.env.NEXT_PUBLIC_BASE_PATH_URL.replace(/\/+$/, "");
    }
    return "/EWS_Portal";
  }

  export default getBasePath;
