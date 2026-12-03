"use client";

import {
  BillingBillClientsConfirmModal,
} from "@/features/billing/components/BillingListConfirmModals";
import { useBillingInvoiceStatusStore } from "@/features/billing/store/billing-invoice-status.store";
import { getBillClientsBatchPreview } from "@/features/billing/utils/billing-bill-clients.utils";
import { getCurrentMonth } from "@/features/billing/utils/billing-list.utils";
import { formatBillingCompetence } from "@/features/billing/utils/billing.utils";
import { NewClientDrawer } from "@/features/clients/components/NewClientDrawer";
import { PrimaryButton } from "@/design-system/ui";
import { PageTitle } from "@/shared/components/PageTitle";
import { FinancialIcon } from "@/shared/components/sidebar/icons";
import { nucleusPrivatePageShellSpaceY6Class } from "@/shared/styles/prototypePageShell";
import { Button, Switch } from "@heroui/react";
import { useEffect, useMemo, useState } from "react";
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
  const [isNewClientDrawerOpen, setIsNewClientDrawerOpen] = useState(false);
  const [isBillClientsModalOpen, setIsBillClientsModalOpen] = useState(false);
  const billingStatusRevision = useBillingInvoiceStatusStore((state) => state.byKey);
  const billClientsClosedInCompetence = useBillingInvoiceStatusStore(
    (state) => state.billClientsClosedInCompetence,
  );
  const currentCompetence = getCurrentMonth();
  const billClientsPreview = useMemo(() => {
    void billingStatusRevision;
    return getBillClientsBatchPreview(currentCompetence);
  }, [currentCompetence, billingStatusRevision]);
  const billClientsModalDescription =
    billClientsPreview.openInvoiceCount > 0 ? (
      <p className="m-0">
        Faturando {billClientsPreview.closedClientCount} clientes para a competência{" "}
        {formatBillingCompetence(currentCompetence).replace("/", " / ")}. Ainda existem{" "}
        {billClientsPreview.openInvoiceCount} faturas com conferência pendente nesta competência.
        Esses clientes não serão faturados.
      </p>
    ) : (
      <p className="m-0">
        Faturando {billClientsPreview.closedClientCount} clientes para a competência{" "}
        {formatBillingCompetence(currentCompetence).replace("/", " / ")}
      </p>
    );
  const faturarClientesLabel =
    billClientsPreview.openClientCount > 0
      ? `Faturar clientes (${billClientsPreview.openClientCount})`
      : "Faturar clientes";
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
  const summaryToolbar = (
  <>
      <Switch
        aria-label="Calcular com custo real"
        size="sm"
        isSelected={query.costType === "real"}
        onValueChange={(isReal) => patchQuery({ costType: isReal ? "real" : "reference" })}
        classNames={{ label: "text-sm text-default-500" }}
      >
        Calcular com custo real
      </Switch>
      <Switch
        aria-label="Exibir inativos"
        size="sm"
        isSelected={query.showInactive === true}
        onValueChange={(showInactive) => patchQuery({ showInactive })}
        classNames={{ label: "text-sm text-default-500" }}
      >
        Exibir inativos
      </Switch>
  </>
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
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          <PrimaryButton onClick={() => setIsNewClientDrawerOpen(true)}>Novo cliente</PrimaryButton>
          <Button
            type="button"
            radius="sm"
            variant="bordered"
            color="default"
            className="h-10 text-sm"
            onPress={() => setIsBillClientsModalOpen(true)}
          >
            {faturarClientesLabel}
          </Button>
          <FinancialFilters
            className="shrink-0"
            value={query}
            onChange={patchQuery}
            onClear={() =>
              patchQuery({ profitCenterIds: [], tagIds: [], appliedDrawerFilters: undefined })
            }
          />
        </div>
      </div>
      <FinancialSummaryCards summary={summary} headerEndContent={summaryToolbar} />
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
      <BillingBillClientsConfirmModal
        isOpen={isBillClientsModalOpen}
        onClose={() => setIsBillClientsModalOpen(false)}
        description={billClientsModalDescription}
        onConfirm={() => {
          billClientsClosedInCompetence(currentCompetence);
          setIsBillClientsModalOpen(false);
        }}
      />
      <NewClientDrawer
        isOpen={isNewClientDrawerOpen}
        onOpenChange={setIsNewClientDrawerOpen}
      />
    </div>
  );
}
