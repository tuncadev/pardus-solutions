import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/studio/actions";
import { studioContent } from "@/content/studio";
import type { StudioUser } from "@/lib/studio-auth/types";
import { StudioIcon } from "./studio-icon";
import { StudioMark } from "./studio-mark";

type StudioSection = "overview" | "content" | "account";

const navigation = [
  { id: "overview", href: "/studio", icon: "overview" },
  { id: "content", href: "/studio/content", icon: "content" },
  { id: "account", href: "/studio/account", icon: "account" },
] as const;

export function StudioShell({
  active,
  user,
  children,
}: {
  active: StudioSection;
  user: StudioUser;
  children: ReactNode;
}) {
  return (
    <div className="studio-shell">
      <a className="studio-skip-link" href="#studio-main">
        {studioContent.skipLink}
      </a>
      <aside className="studio-sidebar" aria-label={studioContent.productLabel}>
        <Link
          href="/studio"
          className="studio-brand"
          aria-label={studioContent.productName}
          translate="no"
        >
          <StudioMark compact />
          <span>
            <strong>{studioContent.productName}</strong>
            <small>{studioContent.productLabel}</small>
          </span>
        </Link>

        <nav className="studio-navigation" aria-label={studioContent.navigation.label}>
          {navigation.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              aria-label={studioContent.navigation[item.id]}
              aria-current={active === item.id ? "page" : undefined}
            >
              <StudioIcon name={item.icon} />
              <span>{studioContent.navigation[item.id]}</span>
            </Link>
          ))}
        </nav>

        <div className="studio-sidebar-footer">
          <a href="/en" target="_blank" rel="noreferrer">
            <StudioIcon name="external" />
            <span>{studioContent.navigation.viewSite}</span>
          </a>
          <form action={logoutAction}>
            <button type="submit">
              <StudioIcon name="logout" />
              <span>{studioContent.navigation.logout}</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="studio-main-column">
        <header className="studio-topbar">
          <div>
            <span className="studio-presence" />
            <span>{studioContent.connected}</span>
          </div>
          <Link href="/studio/account" className="studio-user-chip" translate="no">
            <span>{user.username.slice(0, 1).toUpperCase()}</span>
            <span>
              <strong>{user.username}</strong>
              <small>{user.role}</small>
            </span>
          </Link>
          <form action={logoutAction} className="studio-mobile-logout">
            <button type="submit" aria-label={studioContent.navigation.logout}>
              <StudioIcon name="logout" />
            </button>
          </form>
        </header>
        <main id="studio-main" className="studio-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
