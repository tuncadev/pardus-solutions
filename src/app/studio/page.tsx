import { redirect } from "next/navigation";
import Link from "next/link";
import { StudioIcon } from "@/components/studio/studio-icon";
import { StudioShell } from "@/components/studio/studio-shell";
import { studioContent } from "@/content/studio";
import { getAuthorizedStudioUser } from "@/lib/studio-auth/session";

export default async function StudioOverviewPage() {
  const user = await getAuthorizedStudioUser("access_studio");
  if (!user) redirect("/studio/login");

  const content = studioContent.overview;
  const metrics = [
    { label: content.roleLabel, value: user.role },
    { label: content.statusLabel, value: content.statusValue },
    { label: content.pagesLabel, value: content.pagesValue },
    { label: content.languagesLabel, value: content.languagesValue },
  ];

  return (
    <StudioShell active="overview" user={user}>
      <header className="studio-page-header">
        <p className="studio-kicker">{content.eyebrow}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </header>

      <dl className="studio-metrics">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>

      <div className="studio-dashboard-grid">
        <section className="studio-panel studio-library-panel">
          <div className="studio-panel-heading">
            <div>
              <p className="studio-kicker">{content.libraryEyebrow}</p>
              <h2>{content.libraryTitle}</h2>
            </div>
            <span className="studio-stage-badge">{content.stageLabel}</span>
          </div>
          <p className="studio-panel-description">{content.libraryDescription}</p>
          <Link className="studio-library-action" href="/studio/content">
            {studioContent.editor.edit}
            <span aria-hidden>→</span>
          </Link>
          <div className="studio-library-list">
            {content.libraryItems.map((item, index) => (
              <article key={item.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="studio-panel studio-security-panel">
          <p className="studio-kicker">{content.securityEyebrow}</p>
          <h2>{content.securityTitle}</h2>
          <ul>
            {content.securityItems.map((item) => (
              <li key={item}>
                <span>
                  <StudioIcon name="check" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </StudioShell>
  );
}
