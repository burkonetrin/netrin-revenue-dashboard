"use client";

import { formatMetricsMonthShort } from "@/clientesDashboardMockFormat";
import { ChevronLeft, ChevronRight } from "lucide-react";

const NAV_BUTTON_CLASS =
  "inline-flex shrink-0 items-center justify-center rounded-md p-0.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-100";

export function ProductNumbersMetricsMonthNav({
  year,
  month,
  onShiftMonth,
}: {
  year: number;
  month: number;
  onShiftMonth: (deltaMonths: number) => void;
}) {
  const label = formatMetricsMonthShort(year, month);

  return (
    <div className="flex w-full items-center justify-start gap-0">
      <button
        type="button"
        className={NAV_BUTTON_CLASS}
        aria-label="Mês anterior"
        onClick={() => onShiftMonth(-1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      <span className="px-0.5 text-xs font-medium tabular-nums text-zinc-600">
        {label}
      </span>
      <button
        type="button"
        className={NAV_BUTTON_CLASS}
        aria-label="Próximo mês"
        onClick={() => onShiftMonth(1)}
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </div>
  );
}