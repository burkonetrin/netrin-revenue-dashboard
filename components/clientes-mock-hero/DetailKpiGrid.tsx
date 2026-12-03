"use client";

import type { ReactNode } from "react";
import { Chip } from "@heroui/react";
import {
  DETAIL_KPIS,
  type MockDetailKpi,
  type MockDiscountBreakdownLine,
  type MockFranchiseTotal12Line,
} from "../../clientesDashboardMockData";
import { fmtDetail, fmtN } from "../../clientesDashboardMockFormat";
import { FINANCIAL_METRIC_INFO_TOOLTIP } from "@/features/financial-management/constants/financialMetricInfoTooltip";
import { MockInfoTooltip } from "./MockInfoTooltip";
import { CmpRight } from "./CmpRight";
import { MonthlyCompositionTooltipContent } from "@/shared/components/MonthlyCompositionTooltipContent";
import { TOOLTIP_MUTED_CLASS, TOOLTIP_TITLE_CLASS } from "@/shared/constants/tooltip.constants";

function DiscountBreakdownTooltip({ lines }: { lines: MockDiscountBreakdownLine[] }) {
  return (
    <div className="space-y-3">
      {lines.map((line) => (
        <div key={`${line.kind}-${line.name}`}>
          <p className={`${TOOLTIP_TITLE_CLASS} m-0`}>{line.kind}:</p>
          <p className={`${TOOLTIP_MUTED_CLASS} m-0 mt-0.5`}>
            {line.name}: {fmtDetail(line.value)}
          </p>
        </div>
      ))}
    </div>
  );
}

function Total12FranchisesTooltip({
  lines,
}: {
  lines: MockFranchiseTotal12Line[];
}) {
  return (
    <div className="space-y-3">
      {lines.map((line) => (
        <div key={line.name}>
          <p className={`${TOOLTIP_TITLE_CLASS} m-0`}>{line.name}</p>
          <p className={`${TOOLTIP_MUTED_CLASS} m-0 mt-0.5`}>
            {fmtDetail(line.value)} · {fmtN(line.consultas)} consultas
          </p>
        </div>
      ))}
    </div>
  );
}

export function HierarchyDetailKpiCards({
  items,
  narrowCards = false,
  wrapperClassName,
  trailing,
}: {
  items: MockDetailKpi[];
  /** Cards mais estreitos (Gestão Financeira); o gap entre cards permanece o mesmo. */
  narrowCards?: boolean;
  wrapperClassName?: string;
  trailing?: ReactNode;
}) {
  if (items.length === 0 && !trailing) return null;
  const layoutClass = narrowCards
    ? "flex flex-wrap gap-2.5"
    : "grid grid-cols-2 gap-2.5 md:grid-cols-4 xl:grid-cols-5";
  return (
    <div className={wrapperClassName ?? `mb-5 ${layoutClass}`}>
      {items.map((k) => {
        const infoTooltipProps = narrowCards ? FINANCIAL_METRIC_INFO_TOOLTIP : {};
        const val = k.pct ? `${k.c}%` : fmtDetail(k.c);
        const showGrowthBadge =
          k.growthPct != null &&
          k.l !== "Média últimos 3 meses" &&
          k.l !== "Total últimos 12 meses";
        return (
          <div
            key={k.l}
            className={`rounded-[10px] border border-zinc-200 bg-white px-3 py-2.5 ${
              narrowCards ? "w-[192px] shrink-0" : ""
            }`}
          >
            <div className="mb-1.5 flex items-start justify-between gap-2">
              <span className="text-[11px] text-zinc-500 leading-tight">{k.l}</span>
              {showGrowthBadge ? (
                <CmpRight
                  cur={100 * (1 + k.growthPct! / 100)}
                  prev={100}
                  className="shrink-0 text-[10px] font-normal"
                />
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[15px] font-semibold">{val}</span>
              {k.total12MonthlyBilling?.length ? (
                <MockInfoTooltip
                  {...infoTooltipProps}
                  content={
                    <MonthlyCompositionTooltipContent
                      lines={k.total12MonthlyBilling}
                      formatValue={fmtDetail}
                    />
                  }
                />
              ) : k.total12FranchiseBreakdown?.length ? (
                <MockInfoTooltip
                  {...infoTooltipProps}
                  content={
                    <Total12FranchisesTooltip
                      lines={k.total12FranchiseBreakdown}
                    />
                  }
                />
              ) : null}
              {k.discountBreakdown?.length ? (
                <MockInfoTooltip
                  {...infoTooltipProps}
                  content={
                    <DiscountBreakdownTooltip lines={k.discountBreakdown} />
                  }
                />
              ) : null}
              {k.chip ? (
                <Chip
                  size="sm"
                  variant="flat"
                  classNames={{
                    base: "bg-primary-50 text-primary h-auto",
                    content: "text-[11px] font-medium",
                  }}
                >
                  {k.chip}
                </Chip>
              ) : null}
            </div>
          </div>
        );
      })}
      {trailing}
    </div>
  );
}

export function DetailKpiGrid() {
  return <HierarchyDetailKpiCards items={DETAIL_KPIS} />;
}