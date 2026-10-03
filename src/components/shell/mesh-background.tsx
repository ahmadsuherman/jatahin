export function MeshBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <div className="mesh-blob mesh-a" />
      <div className="mesh-blob mesh-b" />
    </div>
  );
}
