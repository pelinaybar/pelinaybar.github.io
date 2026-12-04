"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// Try each column count and keep the largest circles that fit the available area.
export function fitSummaryLogos(count: number, width: number, height: number) {
  let best = { size: 0, gap: 0, columns: 1 };
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    const size = Math.floor(Math.min(146, width / (columns + (columns - 1) * 0.1), height / (rows + (rows - 1) * 0.1)) * 100) / 100;
    if (size > best.size) best = { size, gap: Math.min(8, size * 0.1), columns };
  }
  return best;
}

export default function SummaryLogos({ count, children }: { count: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ size: 0, gap: 0, columns: 1 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      // client dimensions stay in canvas pixels when the preview is zoomed.
      const next = fitSummaryLogos(count, Math.max(0, node.clientWidth - 4), Math.max(0, node.clientHeight - 16));
      setLayout(previous => previous.size === next.size && previous.columns === next.columns ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [count]);
  return (
    <div ref={ref} className="summary-logos" style={{ "--summary-logo-size": `${layout.size}px`, "--summary-logo-gap": `${layout.gap}px` } as CSSProperties}>
      <div className="summary-logo-items" style={{ width: layout.columns * layout.size + (layout.columns - 1) * layout.gap }}>
        {children}
      </div>
    </div>
  );
}
