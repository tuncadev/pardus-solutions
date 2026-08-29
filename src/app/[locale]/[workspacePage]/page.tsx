import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { SiteShell } from "@/components/layout/site-shell";
import {
  additionalWorkspacePageIds,
  getWorkspacePage,
  isAdditionalWorkspacePageId,
} from "@/content/site";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";

type AdditionalWorkspacePageProps = {
  params: Promise<{ locale: string; workspacePage: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return additionalWorkspacePageIds.map((workspacePage) => ({ workspacePage }));
}

export async function generateMetadata({ params }: AdditionalWorkspacePageProps) {
  const { locale, workspacePage } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();
  if (!isAdditionalWorkspacePageId(workspacePage)) notFound();

  const t = await getTranslations({ locale });
  const page = getWorkspacePage(workspacePage);

  return {
    title: t(`WorkspacePages.${workspacePage}.title`),
    description: t(`WorkspacePages.${workspacePage}.description`),
    robots: { index: false, follow: true },
    alternates: getLocalizedAlternates(page.href, locale),
  };
}

export default async function AdditionalWorkspacePage({ params }: AdditionalWorkspacePageProps) {
  const { workspacePage } = await params;

  if (!isAdditionalWorkspacePageId(workspacePage)) notFound();

  return <SiteShell activeTab={workspacePage} />;
}
