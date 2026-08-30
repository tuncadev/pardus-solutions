import { redirect } from "next/navigation";
import { StudioLoginForm } from "@/components/studio/studio-login-form";
import { StudioMark } from "@/components/studio/studio-mark";
import { studioContent } from "@/content/studio";
import { getCurrentStudioUser } from "@/lib/studio-auth/session";

export default async function StudioLoginPage() {
  if (await getCurrentStudioUser()) redirect("/studio");

  return (
    <main className="studio-login-page">
      <section className="studio-login-card" aria-labelledby="studio-login-title">
        <aside className="studio-login-manifest">
          <StudioMark />
          <div>
            <p className="studio-kicker">{studioContent.productName}</p>
            <h2>{studioContent.login.manifestTitle}</h2>
            <p>{studioContent.login.manifestDescription}</p>
          </div>
          <ol>
            {studioContent.login.manifestItems.map((item, index) => (
              <li key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ol>
        </aside>

        <div className="studio-login-panel">
          <p className="studio-kicker">{studioContent.login.eyebrow}</p>
          <h1 id="studio-login-title">{studioContent.login.title}</h1>
          <p className="studio-lede">{studioContent.login.description}</p>
          <StudioLoginForm />
        </div>
      </section>
    </main>
  );
}
