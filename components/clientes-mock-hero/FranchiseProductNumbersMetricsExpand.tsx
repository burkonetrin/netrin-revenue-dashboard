"use client";

import type { ReactNode } from "react";
import { ProductNumbersDailyChart } from "./ProductNumbersDailyChart";
import { ProductNumbersRowMonthSummary } from "./ProductNumbersRowMonthSummary";
import type { ProductNumbersRow } from "@/clientesDashboardMockData";

/** Conteúdo ao expandir a coluna Métricas na tabela de franquias (aba Clientes). */
export function FranchiseProductNumbersMetricsExpand({
  row,
  year,
  month,
  className = "mt-3 flex w-full max-w-[min(100%,64rem)] flex-col gap-3",
  chartHeight,
  headerContent,
}: {
  row: ProductNumbersRow;
  year: number;
  month: number;
  className?: string;
  chartHeight?: number;
  headerContent?: ReactNode;
}) {
  return (
    <div className={className}>
      {headerContent}
      <ProductNumbersRowMonthSummary row={row} />
      <ProductNumbersDailyChart row={row} year={year} month={month} chartHeight={chartHeight} />
    </div>
  );
}