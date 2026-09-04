"use client";

type WindowsExplorerControlsProps = {
  minimizeLabel: string;
  closeLabel: string;
  onMinimize: () => void;
  onClose: () => void;
  target: string;
};

export function WindowsExplorerControls({
  minimizeLabel,
  closeLabel,
  onMinimize,
  onClose,
  target,
}: WindowsExplorerControlsProps) {
  return (
    <span data-windows-explorer-controls className="items-stretch self-stretch">
      <button
        type="button"
        onClick={onMinimize}
        aria-label={minimizeLabel}
        title={minimizeLabel}
        data-window-minimize={target}
        className="focus-visible:outline-focus grid size-11 shrink-0 place-items-center text-[var(--system-chrome-text)] transition-colors duration-150 hover:bg-[var(--windows-control-hover)] focus-visible:outline-3 focus-visible:outline-offset-[-3px] active:bg-[var(--windows-control-active)] motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="h-px w-3 bg-current" />
      </button>
      <span aria-hidden="true" className="grid size-11 place-items-center">
        <span className="size-3 border border-current" />
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={closeLabel}
        data-window-close={target}
        className="focus-visible:outline-focus grid size-11 shrink-0 place-items-center transition-colors hover:bg-[#c42b1c] hover:text-white focus-visible:outline-3 focus-visible:outline-offset-[-3px] active:bg-[#a9251a] motion-reduce:transition-none"
      >
        <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current" aria-hidden="true">
          <path d="m3 3 10 10M13 3 3 13" strokeLinecap="round" strokeWidth="1.2" />
        </svg>
      </button>
    </span>
  );
}
