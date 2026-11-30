export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://iamsg97.github.io/personal-website"
).replace(/\/+$/, "");
