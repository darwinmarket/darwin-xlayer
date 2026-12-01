/** The path the app is served under (next.config.mjs `basePath`). Keep the two in sync. */
export const BASE_PATH = "/xlayer";

/** A public/ asset URL under the base path, for plain <img>, CSS and fetch URLs that Next does not rewrite. */
export const asset = (path: string) => `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
