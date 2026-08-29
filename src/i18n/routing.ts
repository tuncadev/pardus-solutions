import { defineRouting } from "next-intl/routing";

export const localeCookieName = "NEXT_LOCALE";

export const routing = defineRouting({
  locales: ["en", "uk", "tr", "uk-ru"],
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: true,
  localeCookie: {
    name: localeCookieName,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  },
  pathnames: {
    "/": "/",
    "/work": "/work",
    "/notes": "/notes",
    "/about": "/about",
    "/ideas": "/ideas",
    "/blog": "/blog",
    "/contact": "/contact",
    "/playground": "/playground",
  },
});

export type AppLocale = (typeof routing.locales)[number];

export const localeLanguageTags: Record<AppLocale, string> = {
  en: "en",
  uk: "uk",
  tr: "tr",
  "uk-ru": "ru",
};
