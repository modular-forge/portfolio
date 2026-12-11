/**
 * Inline style of spark `i` (a margin spark, an intro spark or a footer ember): its position as percentages of its
 * layer, size (3–6 px), timing (2.8–5.6 s, staggered so no spark flashes more than once in 2.8 s)
 * and one of the theme's three spark colours. The values depend only on `i`, so the prerendered
 * HTML and the browser agree. Styles: `.spark` in `styles.scss`.
 */
export function sparkStyle(i: number, left: number, top: number): string {
  const size = 3 + (i % 4);
  const delay = (i * 0.61) % 5;
  const duration = 2.8 + (i % 5) * 0.7;
  return [
    `left: ${left.toFixed(1)}%`,
    `top: ${top.toFixed(1)}%`,
    `--size: ${size}px`,
    `--delay: ${delay.toFixed(2)}s`,
    `--duration: ${duration.toFixed(1)}s`,
    `--spark-color: var(--color-spark-${(i % 3) + 1})`,
  ].join('; ');
}
