export function MolecularBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Gradientes sutis de atmosfera (sem blur excessivo para economizar GPU) */}
      <div
        className="absolute -top-32 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(37, 99, 235, 0.42) 0%, rgba(6, 182, 212, 0.16) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-64 -right-32 h-[380px] w-[380px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle at center, rgba(124, 58, 237, 0.45) 0%, transparent 70%)',
        }}
      />
      <div className="bg-molecular-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black_30%,transparent_95%)]" />
    </div>
  )
}
