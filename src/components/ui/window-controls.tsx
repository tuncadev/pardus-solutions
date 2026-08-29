export function WindowControls() {
  return (
    <span className="inline-flex items-center gap-2" aria-hidden="true" data-window-controls>
      <span
        data-window-control="close"
        className="size-3 rounded-full border border-black/15 bg-[#ff5f57] shadow-[inset_0_0_0_0.5px_rgb(255_255_255/18%)]"
      />
      <span
        data-window-control="minimize"
        className="size-3 rounded-full border border-black/15 bg-[#febc2e] shadow-[inset_0_0_0_0.5px_rgb(255_255_255/18%)]"
      />
      <span
        data-window-control="maximize"
        className="size-3 rounded-full border border-black/15 bg-[#28c840] shadow-[inset_0_0_0_0.5px_rgb(255_255_255/18%)]"
      />
    </span>
  );
}
