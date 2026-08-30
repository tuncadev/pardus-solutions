export function StudioMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="studio-mark" data-compact={compact || undefined} aria-hidden="true">
      <span>P</span>
      <i />
      <i />
    </span>
  );
}
