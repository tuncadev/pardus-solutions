import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { localeCookieName, routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

function getPreferredLocale(acceptLanguage: string | null) {
  if (!acceptLanguage) return undefined;

  return acceptLanguage
    .split(",")
    .map((entry) => {
      const [rawTag, ...parameters] = entry.trim().toLowerCase().split(";");
      const tag = rawTag ?? "";
      const qualityParameter = parameters.find((parameter) => parameter.trim().startsWith("q="));
      const quality = qualityParameter ? Number(qualityParameter.trim().slice(2)) : 1;

      return { tag, quality: Number.isFinite(quality) ? quality : 0 };
    })
    .sort((a, b) => b.quality - a.quality)
    .find(({ tag }) => /^(en|uk|tr|ru)(-|$)/.test(tag))?.tag;
}

export default function proxy(request: NextRequest) {
  const hasLocalePrefix = routing.locales.some(
    (locale) =>
      request.nextUrl.pathname === `/${locale}` ||
      request.nextUrl.pathname.startsWith(`/${locale}/`),
  );
  const savedLocale = request.cookies.get(localeCookieName)?.value;
  const hasSavedLocale = routing.locales.some((locale) => locale === savedLocale);
  const preferredLocale = getPreferredLocale(request.headers.get("accept-language"));

  if (!hasLocalePrefix && !hasSavedLocale && preferredLocale?.startsWith("ru")) {
    const destination = request.nextUrl.clone();
    destination.pathname = `/uk-ru${request.nextUrl.pathname}`;

    return NextResponse.redirect(destination);
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|trpc|studio(?:/|$)|_next|_vercel|.*\\..*).*)",
};
