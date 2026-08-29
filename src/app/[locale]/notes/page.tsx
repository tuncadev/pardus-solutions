import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { SiteShell } from "@/components/layout/site-shell";
import { getPageDefinition, getPageLocaleContent } from "@/content/pages";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";

type NotesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: NotesPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  const page = getPageDefinition("notes");
  const metadata = getPageLocaleContent("notes", locale).metadata;

  return {
    title: metadata.title,
    description: metadata.description,
    robots: { index: false, follow: true },
    alternates: getLocalizedAlternates(page.route, locale),
  };
}

export default async function NotesPage({ params }: NotesPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  return <SiteShell activeTab="notes" locale={locale} />;
}
