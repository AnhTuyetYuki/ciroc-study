export function ProgressBar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-white ring-1 ring-black/5" aria-label={`${value}/${max}`}>
      <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}
