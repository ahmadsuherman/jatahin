const strokes: Record<string, string> = { tertinggal: "stroke-amber", terlewat: "stroke-danger" };

/** Cincin kemajuan target; persennya dibulatkan ke bawah agar 100% berarti benar-benar tercapai. */
export function GoalRing({ progress, status, hero = false, className = "" }: {
  progress: number;
  status: string;
  /** Warna untuk latar hijau tua. */
  hero?: boolean;
  className?: string;
}) {
  const percent = Math.floor(progress * 100);
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center ${className}`}
      role="progressbar"
      aria-label="Kemajuan target"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg viewBox="0 0 36 36" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90" fill="none" strokeWidth="4">
        <circle cx="18" cy="18" r="15.5" className={hero ? "stroke-hero-ink/15" : "stroke-line/10"} />
        {progress > 0 && (
          <circle
            cx="18" cy="18" r="15.5" pathLength="100" strokeLinecap="round"
            strokeDasharray={`${Math.max(1, progress * 100)} 100`}
            className={hero ? "stroke-hero-warm" : (strokes[status] ?? "stroke-accent")}
          />
        )}
      </svg>
      <span aria-hidden="true" className="font-semibold tabular-nums">{percent}%</span>
    </span>
  );
}
