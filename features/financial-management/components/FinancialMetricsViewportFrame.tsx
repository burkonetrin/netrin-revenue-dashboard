"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const VIEWPORT_GUTTER_PX = 48;
const MAX_WIDTH_RATIO = 0.88;

export const FINANCIAL_TABLE_SCROLL_ROOT_ATTR = "data-financial-table-scroll-root";

/** Scroll horizontal principal da tabela GF (só o nível raiz cria overflow). */
export function findFinancialTableScrollRoot(anchor: HTMLElement | null): HTMLElement | null {
  if (!anchor) return null;
  const section = anchor.closest(".financial-analytics-table");
  const markedRoot = section?.querySelector(`[${FINANCIAL_TABLE_SCROLL_ROOT_ATTR}]`);
  if (markedRoot instanceof HTMLElement && markedRoot.contains(anchor)) {
    return markedRoot;
  }
  let node: HTMLElement | null = anchor.parentElement;
  while (node) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowX) || /(auto|scroll)/.test(style.overflow)) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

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
      const scrollRoot = findFinancialTableScrollRoot(anchor);
      const visibleWidth = scrollRoot
        ? scrollRoot.getBoundingClientRect().width
        : viewportWidth;
      const available = Math.min(
        visibleWidth - VIEWPORT_GUTTER_PX,
        viewportWidth - VIEWPORT_GUTTER_PX * 2,
      );
      setWidthPx(Math.max(280, Math.round(available * MAX_WIDTH_RATIO)));
    };

    measure();
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    const anchor = anchorRef.current;
    if (observer && anchor) {
      observer.observe(anchor);
      const scrollRoot = findFinancialTableScrollRoot(anchor);
      if (scrollRoot instanceof Element) {
        observer.observe(scrollRoot);
      }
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