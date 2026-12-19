export function Logo() {
  return (
    <span className="inline-flex items-center gap-[9px]">
      <svg viewBox="0 0 58 56" className="h-5 w-auto" aria-hidden="true" focusable="false">
        <rect width="32" height="14" rx="7" className="fill-red" />
        <rect y="21" width="46" height="14" rx="7" className="fill-ink" />
        <rect y="42" width="58" height="14" rx="7" className="fill-ink" />
      </svg>
      <span className="text-[23px] font-bold tracking-[-0.05em]">Scope</span>
    </span>
  );
}
