"use client";

import { PageTitle } from "@/shared/components/PageTitle";
import { FinancialIcon } from "@/shared/components/sidebar/icons";
import { nucleusPrivatePageShellSpaceY6Class } from "@/shared/styles/prototypePageShell";
import { Switch } from "@heroui/react";
import { useEffect, useState } from "react";
import type { CostManagementGateway } from "../services/costManagement.gateway";
import { prototypeCostManagementGateway } from "../services/costManagement.gateway";
import type {
  CostManagementHierarchyLevel,
  CostManagementLevel,
  CostManagementQuery,
  CostManagementRow,
  CostManagementSummary,
} from "../types/costManagement.types";
import { createInitialCostManagementQuery } from "../types/costManagement.types";
import { buildAccordionChildQuery, buildFinancialVisualizationResetKey, resetAccordionQuery } from "../utils/financialAccordion";
export {
  isProjectsManualInvoiceDrillDown,
  supportsProjectsManualInvoices,
} from "../utils/financialAccordion";
import { FinancialAccordionTable } from "./FinancialAccordionTable";
import { FinancialFilters } from "./FinancialFilters";
import { FinancialSummaryCards } from "./FinancialSummaryCards";
import { HierarchyOrderEditor } from "./HierarchyOrderEditor";
import { formatFinancialCompetenceSubtitle } from "../utils/financialCompetenceLabel.utils";

export function buildDrillDownQuery(
  query: CostManagementQuery,
  level: CostManagementLevel,
  row: CostManagementRow,
): CostManagementQuery {
  return buildAccordionChildQuery(query, level, row);
}

export function buildBreadcrumbQuery(
  query: CostManagementQuery,
  breadcrumbIndex: number,
): CostManagementQuery {
  const selected = Object.fromEntries(
    query.hierarchy
      .slice(0, breadcrumbIndex)
      .filter((level) => query.selected[level])
      .map((level) => [level, query.selected[level]]),
  );
  return { ...query, selected, search: "" };
}

export function FinancialManagementPage({
  gateway = prototypeCostManagementGateway,
  now = new Date(),
}: { gateway?: CostManagementGateway; now?: Date }) {
  const [query, setQuery] = useState(() => createInitialCostManagementQuery(now));
  const [summaryTemplateContext, setSummaryTemplateContext] = useState<
    Pick<CostManagementQuery, "selected" | "backgroundCheckTemplateId"> | undefined
  >();
  const [pendingHierarchy, setPendingHierarchy] = useState<CostManagementHierarchyLevel[]>(
    query.hierarchy,
  );
  const [visualizationGeneration, setVisualizationGeneration] = useState(0);
  const [summaryState, setSummaryState] = useState<{
    key: string;
    summary: CostManagementSummary;
  } | null>(null);
  const [summaryError, setSummaryError] = useState<Error | null>(null);
  const summaryQuery = {
    ...query,
    selected: summaryTemplateContext?.selected ?? query.selected,
    backgroundCheckTemplateId: summaryTemplateContext?.backgroundCheckTemplateId,
  };
  const summaryKey = `${query.referenceMonth}-${query.hierarchy.join(",")}-${JSON.stringify(summaryQuery.selected)}-${query.profitCenterIds.join(",")}-${query.tagIds.join(",")}-${query.costType}-${summaryQuery.backgroundCheckTemplateId ?? ""}`;
  const summary = summaryState?.key === summaryKey ? summaryState.summary : null;

  // biome-ignore lint/correctness/useExhaustiveDependencies: filtros e paginação não devem recarregar os totalizadores.
  useEffect(() => {
    let active = true;
    setSummaryError(null);
    void gateway
      .getSummary(summaryQuery)
      .then((nextSummary) => {
        if (active) setSummaryState({ key: summaryKey, summary: nextSummary });
      })
      .catch(
        (cause) =>
          active &&
          setSummaryError(
            cause instanceof Error
              ? cause
              : new Error("Não foi possível carregar os totalizadores."),
          ),
      );
    return () => {
      active = false;
    };
  }, [gateway, summaryKey]);
  const patchQuery = (patch: Partial<CostManagementQuery>) => {
    setSummaryTemplateContext(undefined);
    setQuery((current) => ({ ...current, ...patch }));
  };
  const accordionVisualizationKey = buildFinancialVisualizationResetKey(
    query.hierarchy,
    visualizationGeneration,
  );

  const generate = () => {
    setSummaryTemplateContext(undefined);
    const nextHierarchy = [...pendingHierarchy];
    setVisualizationGeneration((current) => current + 1);
    setQuery((current) => ({
      ...resetAccordionQuery(current),
      hierarchy: nextHierarchy,
    }));
    setPendingHierarchy(nextHierarchy);
  };
  const costModeSwitch = (
    <Switch
      aria-label="Calcular com custo real"
      size="sm"
      isSelected={query.costType === "real"}
      onValueChange={(isReal) => patchQuery({ costType: isReal ? "real" : "reference" })}
      classNames={{ label: "text-sm text-default-500" }}
    >
      Calcular com custo real
    </Switch>
  );

  return (
    <div className={nucleusPrivatePageShellSpaceY6Class}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 w-full text-left">
          <PageTitle icon={<FinancialIcon color="currentColor" />} label="Gestão Financeira" />
          <p className="mt-4 text-left text-lg font-medium text-default-600">
            {formatFinancialCompetenceSubtitle(query.referenceMonth)}
          </p>
        </div>
        <FinancialFilters
          className="shrink-0"
          value={query}
          onChange={patchQuery}
          onClear={() =>
            patchQuery({ profitCenterIds: [], tagIds: [], appliedDrawerFilters: undefined })
          }
        />
      </div>
      {summary ? (
        <FinancialSummaryCards summary={summary} headerEndContent={costModeSwitch} />
      ) : (
        <div className="flex justify-end">{costModeSwitch}</div>
      )}
      <HierarchyOrderEditor
        value={pendingHierarchy}
        onChange={setPendingHierarchy}
        onGenerate={generate}
      />
      {summaryError ? (
        <section
          role="alert"
          className="rounded-xl border border-danger-200 p-4 text-sm text-danger-600"
        >
          {summaryError.message}
        </section>
      ) : null}
      <FinancialAccordionTable
        gateway={gateway}
        query={query}
        visualizationResetKey={accordionVisualizationKey}
        onBackgroundCheckTemplateChange={setSummaryTemplateContext}
      />
    </div>
  );
}
