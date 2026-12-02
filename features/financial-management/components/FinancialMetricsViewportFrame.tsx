"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const VIEWPORT_GUTTER_PX = 48;
const MAX_WIDTH_RATIO = 0.88;

/** Limita o bloco de métricas à largura visível da janela dentro de tabelas com scroll horizontal. */
export function FinancialMetricsViewportFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [widthPx, setWidthPx] = useState<number | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const viewportWidth = document.documentElement.clientWidth;
      const anchor = anchorRef.current;
      if (!anchor) {
        setWidthPx(Math.max(280, viewportWidth - VIEWPORT_GUTTER_PX * 2));
        return;
      }
      const left = anchor.getBoundingClientRect().left;
      const available = viewportWidth - Math.max(left, 0) - VIEWPORT_GUTTER_PX;
      const capped = Math.min(available, viewportWidth - VIEWPORT_GUTTER_PX * 2);
      setWidthPx(Math.max(280, Math.round(capped * MAX_WIDTH_RATIO) + 150));
    };

    measure();
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (observer && anchorRef.current) {
      observer.observe(anchorRef.current);
      const scrollRoot = anchorRef.current.closest(".overflow-x-auto");
      if (scrollRoot instanceof Element) observer.observe(scrollRoot);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      ref={anchorRef}
      className={`sticky left-0 z-[1] box-border min-w-0 max-w-full shrink-0 ${className}`}
      style={
        widthPx != null
          ? { width: `${widthPx}px`, maxWidth: `${widthPx}px` }
          : { width: "100%", maxWidth: "100%" }
      }
    >
      {children}
    </div>
  );
}