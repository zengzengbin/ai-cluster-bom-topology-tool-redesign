const particles = [
  [6, 9, 2], [13, 26, 1.5], [21, 14, 1], [29, 42, 2], [36, 22, 1.5], [45, 7, 1], [52, 34, 2], [61, 18, 1.5], [70, 43, 1], [78, 11, 2], [87, 29, 1.5], [94, 7, 1]
] as const;

export function ParticleBackground() {
  return <svg className="particle-background" aria-label="科技粒子背景" role="img" viewBox="0 0 100 56" preserveAspectRatio="none">
    <defs><radialGradient id="particle-glow"><stop stopColor="#60a5fa" stopOpacity=".55" /><stop offset="1" stopColor="#60a5fa" stopOpacity="0" /></radialGradient></defs>
    {particles.map(([x, y, r], index) => <g key={`${x}-${y}`} className={`particle particle-${index % 3}`}><circle cx={x} cy={y} r={r * 3} fill="url(#particle-glow)" /><circle cx={x} cy={y} r={r} /></g>)}
  </svg>;
}
