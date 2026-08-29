const systemThemeIds = ["apple", "ubuntu", "windows"] as const;

export type SystemThemeId = (typeof systemThemeIds)[number];

export type SystemThemeSwitcherMessages = {
  legend: string;
  activeLabel: string;
  unavailableLabel: string;
  systems: Record<SystemThemeId, string>;
};

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M15.7 3.2c-.9.1-2 .7-2.6 1.4-.6.7-1.1 1.8-.9 2.8 1 .1 2-.5 2.7-1.2.7-.8 1.1-1.9.8-3Zm3.2 12.6c-.4 1-1 2-1.7 3-.9 1.2-1.8 2.3-3.2 2.3-1.2 0-1.6-.8-3-.8s-1.9.8-3.1.8c-1.3 0-2.2-1.2-3.1-2.4-2.4-3.4-2.6-7.4-1.2-9.6 1-1.6 2.7-2.5 4.3-2.5 1.3 0 2.6.9 3.4.9.8 0 2.3-1.1 3.9-1 1.5.1 2.9.8 3.8 2-3.4 2-2.8 6.8-.2 7.3Z" />
    </svg>
  );
}

function UbuntuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="3.5" r="2" />
      <circle cx="4.6" cy="16.2" r="2" />
      <circle cx="19.4" cy="16.2" r="2" />
      <path
        d="M8.1 5.2 6.6 7.4M4.8 12.7l2.5-.5m9.4 0 2.5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function WindowsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M3 4.1 10.7 3v8.2H3zm8.7-1.2L21 1.6v9.6h-9.3zM3 12.2h7.7V21L3 19.9zm8.7 0H21v10.2l-9.3-1.3z" />
    </svg>
  );
}

const systemIcons: Record<SystemThemeId, React.ReactNode> = {
  apple: <AppleIcon />,
  ubuntu: <UbuntuIcon />,
  windows: <WindowsIcon />,
};

export function SystemThemeSwitcher({ messages }: { messages: SystemThemeSwitcherMessages }) {
  return (
    <div
      role="group"
      aria-label={messages.legend}
      className="m-0 flex min-w-max items-center gap-0.5 border-0 p-0"
    >
      {systemThemeIds.map((system) => {
        const isActive = system === "apple";
        const systemName = messages.systems[system];
        const accessibleLabel = isActive
          ? messages.activeLabel.replace("{system}", systemName)
          : messages.unavailableLabel.replace("{system}", systemName);

        return (
          <span
            key={system}
            role="img"
            aria-label={accessibleLabel}
            aria-current={isActive ? "true" : undefined}
            aria-disabled={isActive ? undefined : "true"}
            title={accessibleLabel}
            data-system-theme={system}
            className="group/system relative grid size-11 shrink-0 place-items-center rounded-xl border border-transparent text-[var(--system-chrome-muted)] aria-disabled:opacity-65 aria-[current=true]:border-black/15 aria-[current=true]:bg-white/75 aria-[current=true]:text-[var(--system-chrome-text)] aria-[current=true]:shadow-[0_2px_7px_rgb(0_0_0/12%)]"
          >
            {systemIcons[system]}
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute right-1 bottom-1 size-1.5 rounded-full border border-white bg-[#0a84ff]"
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
