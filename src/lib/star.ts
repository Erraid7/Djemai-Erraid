/** An eight-pointed star as an SVG path. Side by side at 2r apart, their points touch. */
export function starPath(x: number, y: number, r: number) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const radius = i % 2 ? r * 0.7654 : r;
    const angle = (i * Math.PI) / 8;
    return `${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}
