import { redirect } from "next/navigation";
import { StudioShell } from "@/components/studio/studio-shell";
import { studioContent } from "@/content/studio";
import { getAuthorizedStudioUser } from "@/lib/studio-auth/session";

export default async function StudioContentPage() {
  const user = await getAuthorizedStudioUser("manage_content");
  if (!user) redirect("/studio/login");

  const content = studioContent.content;

  return (
    <StudioShell active="content" user={user}>
      <header className="studio-page-header">
        <p className="studio-kicker">{content.eyebrow}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </header>
      <section className="studio-panel studio-coming-panel">
        <span>{content.formatLabel}</span>
        <h2>{content.readyTitle}</h2>
        <p>{content.readyDescription}</p>
      </section>
    </StudioShell>
  );
}
