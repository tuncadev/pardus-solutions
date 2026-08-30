import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { StudioContentEditorForm } from "@/components/studio/studio-content-editor-form";
import { StudioIcon } from "@/components/studio/studio-icon";
import { StudioShell } from "@/components/studio/studio-shell";
import { studioContent } from "@/content/studio";
import type { AppLocale } from "@/i18n/routing";
import { getAuthorizedStudioUser } from "@/lib/studio-auth/session";
import { StudioContentError, StudioContentRepository } from "@/lib/studio-content/repository";

const locales: AppLocale[] = ["en", "uk", "tr", "uk-ru"];

type StudioContentEditorPageProps = {
  params: Promise<{ resourceId: string }>;
  searchParams: Promise<{ locale?: string | string[] }>;
};

export default async function StudioContentEditorPage({
  params,
  searchParams,
}: StudioContentEditorPageProps) {
  const user = await getAuthorizedStudioUser("manage_content");
  if (!user) redirect("/studio/login");

  const { resourceId } = await params;
  const requestedLocale = (await searchParams).locale;
  const locale =
    typeof requestedLocale === "string" && locales.some((item) => item === requestedLocale)
      ? (requestedLocale as AppLocale)
      : "en";

  let editor: Awaited<ReturnType<StudioContentRepository["getEditor"]>>;
  try {
    editor = await new StudioContentRepository().getEditor(resourceId, locale);
  } catch (error) {
    if (error instanceof StudioContentError && error.code === "not_found") notFound();
    throw error;
  }

  const copy = studioContent.editor;
  const previewPath = editor.resource.previewPath.replace(/^\/en(?=\/|$)/, `/${locale}`);

  return (
    <StudioShell active="content" user={user}>
      <div className="studio-editor-heading">
        <Link href="/studio/content" className="studio-back-link">
          <span aria-hidden>←</span>
          {copy.back}
        </Link>
        <div className="studio-editor-title-row">
          <header className="studio-page-header">
            <p className="studio-kicker" translate="no">
              {editor.resource.relativePath}
            </p>
            <h1>{editor.resource.label}</h1>
            <p>{editor.resource.description}</p>
          </header>
          <Link
            className="studio-preview-link"
            href={previewPath as Route}
            target="_blank"
            rel="noreferrer"
          >
            <StudioIcon name="external" />
            {copy.preview}
          </Link>
        </div>
        <nav className="studio-locale-tabs" aria-label={copy.language}>
          {locales.map((item) => (
            <Link
              key={item}
              href={`/studio/content/${resourceId}?locale=${item}` as Route}
              aria-current={locale === item ? "page" : undefined}
              prefetch={false}
            >
              <span>{item.toUpperCase()}</span>
              {copy.localeNames[item]}
            </Link>
          ))}
        </nav>
      </div>

      <StudioContentEditorForm
        key={editor.revision}
        resourceId={resourceId}
        locale={locale}
        revision={editor.revision}
        fields={editor.fields}
      />
    </StudioShell>
  );
}
