"use client";

import { Switch } from "@heroui/react";
import { financialToolbarSwitchClassNames } from "../constants/financialToolbarSwitch";
import { useState, type ReactNode } from "react";
import type { CostManagementLevel, CostManagementRow } from "../types/costManagement.types";
import { FinancialHierarchyKpiGrid } from "./FinancialHierarchyKpiGrid";
import { FinancialHierarchyMetricsPanel } from "./FinancialHierarchyMetricsPanel";

const KPI_ON_EXPAND_LEVELS = new Set<CostManagementLevel>([
  "client",
  "contract",
  "product",
  "background_check_model",
  "deductible",
]);

/** Níveis em que o gráfico de métricas fica atrás do toggle "Exibir métricas" (padrão oculto). */
const METRICS_TOGGLE_LEVELS = new Set<CostManagementLevel>([
  "client",
  "contract",
  "product",
  "background_check_model",
  "deductible",
]);

export function FinancialHierarchyExpandDetails({
  row,
  parentLevel,
  referenceMonth,
  childContent,
}: {
  row: CostManagementRow;
  parentLevel: CostManagementLevel;
  referenceMonth: string;
  childContent: ReactNode;
}) {
  const [showMetrics, setShowMetrics] = useState(false);
  const showKpi = KPI_ON_EXPAND_LEVELS.has(parentLevel);
  const metricsBehindToggle = METRICS_TOGGLE_LEVELS.has(parentLevel);
  const showMetricsPanel = metricsBehindToggle ? showMetrics : true;

  const metricsToggle = metricsBehindToggle ? (
    <Switch
      aria-label="Exibir métricas"
      size="sm"
      isSelected={showMetrics}
      onValueChange={setShowMetrics}
      classNames={{
        ...financialToolbarSwitchClassNames,
        base: "shrink-0 self-start",
        label: `${financialToolbarSwitchClassNames.label} whitespace-nowrap`,
      }}
    >
      Exibir métricas
    </Switch>
  ) : null;

  return (
    <>
      {showKpi || metricsBehindToggle ? (
        <div className="mb-3 min-w-0">
          <FinancialHierarchyKpiGrid
            row={row}
            parentLevel={parentLevel}
            referenceMonth={referenceMonth}
            kpiWrapperClassName="flex flex-wrap items-start gap-2.5"
            trailing={metricsToggle}
          />
        </div>
      ) : null}
      {showMetricsPanel ? (
        <div className="mb-6">
          <FinancialHierarchyMetricsPanel
            row={row}
            parentLevel={parentLevel}
            referenceMonth={referenceMonth}
          />
        </div>
      ) : null}
      {childContent}
    </>
  );
}