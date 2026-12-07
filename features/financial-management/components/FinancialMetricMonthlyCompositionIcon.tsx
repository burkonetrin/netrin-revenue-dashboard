"use client";

import { MonthlyCompositionTooltipContent } from "@/shared/components/MonthlyCompositionTooltipContent";
import { fmtDetail } from "@/clientesDashboardMockFormat";
import { formatCount, formatDecimal, formatPercent } from "../utils/financialFormatters";
import {
  buildMonthsComposition,
  metricCompositionSeed,
  type CompositionRoundMode,
} from "../utils/metricCompositionMonths.utils";
import { formatCurrency4 } from "@/shared/utils/currency";
import { FinancialMetricInfoTooltip } from "./FinancialMetricInfoTooltip";

const METRIC_COMPOSITION_MONTH_COUNT = 3;

function parseMetricNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function compositionRoundMode(
  kind: "currency" | "currency4" | "count" | "percent" | "decimal",
): CompositionRoundMode {
  if (kind === "count" || kind === "currency") return "integer";
  return "decimal";
}

function formatCompositionValue(
  kind: "currency" | "currency4" | "count" | "percent" | "decimal",
  value: number,
): string {
  if (kind === "count") return formatCount(value);
  if (kind === "decimal") return formatDecimal(String(value)) ?? "—";
  if (kind === "percent") return formatPercent(String(value)) ?? "—";
  if (kind === "currency4") return formatCurrency4(String(value)) ?? "—";
  return fmtDetail(value);
}

export function FinancialMetricMonthlyCompositionIcon({
  value,
  referenceMonth,
  entityLabel,
  metricKey,
  kind,
  ariaLabel = "Consultas por mês no período",
  valueUnit,
}: {
  value: string | number | null | undefined;
  referenceMonth?: string;
  entityLabel: string;
  metricKey: string;
  kind: "currency" | "currency4" | "count" | "percent" | "decimal";
  ariaLabel?: string;
  /** Ex.: "consultas" — só na tooltip da franquia (Consumo no período). */
  valueUnit?: string;
}) {
  const total = parseMetricNumber(value);
  if (!referenceMonth || total === null || total === 0) return null;

  const lines = buildMonthsComposition(
    total,
    referenceMonth,
    metricCompositionSeed(entityLabel, metricKey),
    METRIC_COMPOSITION_MONTH_COUNT,
    compositionRoundMode(kind),
  );

  return (
    <span
      className="inline-flex"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
      role="presentation"
    >
      <FinancialMetricInfoTooltip
        ariaLabel={ariaLabel}
        content={
          <MonthlyCompositionTooltipContent
            lines={lines}
            formatValue={(lineValue) => {
              const formatted = formatCompositionValue(kind, lineValue);
              return valueUnit ? `${formatted} ${valueUnit}` : formatted;
            }}
          />
        }
      />
    </span>
  );
}