import { FINANCIAL_TABLE_SCROLL_ROOT_ATTR } from "../components/FinancialMetricsViewportFrame";

let preservedScrollLeft: number | null = null;

export function findFinancialTableHorizontalScrollRoot(
  anchor: HTMLElement | null,
): HTMLElement | null {
  let node: HTMLElement | null = anchor;
  while (node) {
    if (node.hasAttribute(FINANCIAL_TABLE_SCROLL_ROOT_ATTR)) return node;
    node = node.parentElement;
  }
  const marked = document.querySelector(`[${FINANCIAL_TABLE_SCROLL_ROOT_ATTR}]`);
  return marked instanceof HTMLElement ? marked : null;
}

export function preserveFinancialTableScrollLeft(anchor: HTMLElement | null) {
  const scrollRoot = findFinancialTableHorizontalScrollRoot(anchor);
  if (scrollRoot) preservedScrollLeft = scrollRoot.scrollLeft;
}

export function consumePreservedFinancialTableScrollLeft(): number | null {
  const value = preservedScrollLeft;
  preservedScrollLeft = null;
  return value;
}

export function restoreFinancialTableScrollLeft(anchor: HTMLElement | null, scrollLeft: number) {
  const scrollRoot = findFinancialTableHorizontalScrollRoot(anchor);
  if (scrollRoot) scrollRoot.scrollLeft = scrollLeft;
}