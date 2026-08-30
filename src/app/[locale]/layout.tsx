import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { fontVariables } from "@/app/fonts";
import { getPageLocaleContent } from "@/content/pages";
import { siteConfig } from "@/content/site";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { localeLanguageTags, routing } from "@/i18n/routing";
import { defaultPalette, paletteInitScript } from "@/lib/palettes";
import { defaultSystemTheme, systemThemeInitScript } from "@/lib/system-themes";
import "@/app/globals.css";

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  const metadata = getPageLocaleContent("home", locale).metadata;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: {
      default: metadata.title,
      template: `%s · ${siteConfig.brandName}`,
    },
    description: metadata.description,
    alternates: getLocalizedAlternates("/", locale),
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);

  return (
    <html
      lang={localeLanguageTags[locale]}
      className={fontVariables}
      data-palette={defaultPalette}
      data-system-theme={defaultSystemTheme}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#0c1016" />
      </head>
      <body>
        <NextIntlClientProvider messages={null}>{children}</NextIntlClientProvider>
        <Script id="palette-init" strategy="beforeInteractive">
          {paletteInitScript}
        </Script>
        <Script id="system-theme-init" strategy="beforeInteractive">
          {systemThemeInitScript}
        </Script>
      </body>
    </html>
  );
}
