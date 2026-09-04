"use client";

type UbuntuFilesControlsProps = {
  minimizeLabel: string;
  closeLabel: string;
  onMinimize: () => void;
  onClose: () => void;
  target: string;
};

export function UbuntuFilesControls({
  minimizeLabel,
  closeLabel,
  onMinimize,
  onClose,
  target,
}: UbuntuFilesControlsProps) {
  return (
    <span data-ubuntu-files-controls className="items-center gap-1">
      <button
        type="button"
        onClick={onMinimize}
        aria-label={minimizeLabel}
        title={minimizeLabel}
        data-window-minimize={target}
        className="focus-visible:outline-focus grid size-11 shrink-0 place-items-center rounded-lg text-[#241f31] transition-colors duration-150 hover:bg-black/7 focus-visible:outline-3 focus-visible:outline-offset-1 active:bg-black/12 motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="h-px w-3 bg-current" />
      </button>
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg text-[#241f31]">
        <span className="size-3 border border-current" />
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={closeLabel}
        data-window-close={target}
        className="focus-visible:outline-focus grid size-11 shrink-0 place-items-center rounded-lg text-[#241f31] transition-colors duration-150 hover:bg-[#c42b1c] hover:text-white focus-visible:outline-3 focus-visible:outline-offset-[-3px] active:bg-[#a9251a] motion-reduce:transition-none"
      >
        <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current" aria-hidden="true">
          <path d="m3 3 10 10M13 3 3 13" strokeLinecap="round" strokeWidth="1.35" />
        </svg>
      </button>
    </span>
  );
}
