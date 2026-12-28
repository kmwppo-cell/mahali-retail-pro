export const APP_NAME = "محلي برو";
export const APP_NAME_LATIN = "Mahali Pro";

/** Head tags for a page: title, description and their sharing twins. */
export function pageHead(title: string, description: string) {
  const fullTitle = `${title} | ${APP_NAME}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
