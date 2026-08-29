import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { SiteShell } from "@/components/layout/site-shell";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";

type NotesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: NotesPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: "WorkspacePages.notes" });

  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: true },
    alternates: getLocalizedAlternates("/notes", locale),
  };
}

export default function NotesPage() {
  return <SiteShell activeTab="notes" />;
}
