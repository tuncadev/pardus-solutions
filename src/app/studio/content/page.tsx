import type { Route } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StudioShell } from "@/components/studio/studio-shell";
import { studioContent } from "@/content/studio";
import { getAuthorizedStudioUser } from "@/lib/studio-auth/session";
import { StudioContentRepository } from "@/lib/studio-content/repository";
import { studioContentGroups } from "@/lib/studio-content/resources";

export default async function StudioContentPage() {
  const user = await getAuthorizedStudioUser("manage_content");
  if (!user) redirect("/studio/login");

  const content = studioContent.editor;
  const resources = await new StudioContentRepository().getSummaries();
  const fieldCountLabel = (count: number) =>
    (count === 1 ? content.fieldCountSingle : content.fieldCount).replace("{count}", String(count));

  return (
    <StudioShell active="content" user={user}>
      <header className="studio-page-header">
        <p className="studio-kicker">{content.eyebrow}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </header>

      <div className="studio-content-groups">
        {studioContentGroups.map((group) => (
          <section key={group} aria-labelledby={`content-group-${group}`}>
            <header className="studio-content-group-heading">
              <h2 id={`content-group-${group}`}>{content.groups[group]}</h2>
              <span>
                {fieldCountLabel(
                  resources
                    .filter((resource) => resource.group === group)
                    .reduce((total, resource) => total + resource.fieldCount, 0),
                )}
              </span>
            </header>
            <div className="studio-content-grid">
              {resources
                .filter((resource) => resource.group === group)
                .map((resource) => (
                  <article key={resource.id} className="studio-content-card">
                    <div>
                      <span translate="no">{resource.relativePath}</span>
                      <h3>{resource.label}</h3>
                      <p>{resource.description}</p>
                    </div>
                    <footer>
                      <span>{fieldCountLabel(resource.fieldCount)}</span>
                      <Link href={`/studio/content/${resource.id}` as Route} prefetch={false}>
                        {content.edit}
                      </Link>
                    </footer>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>
    </StudioShell>
  );
}
