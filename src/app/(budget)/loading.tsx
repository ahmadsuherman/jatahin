export default function Loading() {
  return (
    <div role="status" className="space-y-5">
      <p className="text-sm text-muted">Menyiapkan catatanmu…</p>
      <div className="glass h-44 motion-safe:animate-pulse" />
      <div className="h-28 rounded-2xl bg-surface/40 motion-safe:animate-pulse" />
    </div>
  );
}
