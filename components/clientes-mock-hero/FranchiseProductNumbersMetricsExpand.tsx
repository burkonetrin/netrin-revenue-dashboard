"use client";

import { shiftCalendarMonth } from "@/clientesDashboardMockFormat";
import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { ProductNumbersDailyChart } from "./ProductNumbersDailyChart";
import { ProductNumbersMetricsMonthNav } from "./ProductNumbersMetricsMonthNav";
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
  const [viewedPeriod, setViewedPeriod] = useState(() => ({ year, month }));

  useEffect(() => {
    setViewedPeriod({ year, month });
  }, [row.productCode, year, month]);

  const shiftViewedMonth = useCallback((deltaMonths: number) => {
    setViewedPeriod((current) => shiftCalendarMonth(current.year, current.month, deltaMonths));
  }, []);

  const { year: viewedYear, month: viewedMonth } = viewedPeriod;

  return (
    <div className={className}>
      {headerContent}
      <div className="flex flex-col gap-2">
        <ProductNumbersMetricsMonthNav
          year={viewedYear}
          month={viewedMonth}
          onShiftMonth={shiftViewedMonth}
        />
        <ProductNumbersRowMonthSummary row={row} year={viewedYear} month={viewedMonth} />
      </div>
      <ProductNumbersDailyChart
        row={row}
        year={viewedYear}
        month={viewedMonth}
        chartHeight={chartHeight}
      />
    </div>
  );
}