import { redirect } from "next/navigation";
import { StudioPasswordForm } from "@/components/studio/studio-password-form";
import { StudioShell } from "@/components/studio/studio-shell";
import { studioContent } from "@/content/studio";
import { getAuthorizedStudioUser } from "@/lib/studio-auth/session";

export default async function StudioAccountPage() {
  const user = await getAuthorizedStudioUser("manage_settings");
  if (!user) redirect("/studio/login");

  const content = studioContent.account;

  return (
    <StudioShell active="account" user={user}>
      <header className="studio-page-header">
        <p className="studio-kicker">{content.eyebrow}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </header>

      <div className="studio-account-grid">
        <section className="studio-panel studio-identity-card">
          <div className="studio-avatar">{user.username.slice(0, 1).toUpperCase()}</div>
          <dl>
            <div>
              <dt>{content.usernameLabel}</dt>
              <dd>{user.username}</dd>
            </div>
            <div>
              <dt>{content.roleLabel}</dt>
              <dd>{user.role}</dd>
            </div>
          </dl>
        </section>
        <section className="studio-panel studio-password-panel">
          <h2>{studioContent.account.formTitle}</h2>
          <StudioPasswordForm />
        </section>
      </div>
    </StudioShell>
  );
}
