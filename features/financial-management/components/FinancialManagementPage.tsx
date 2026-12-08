"use client";

import {
  BillingBillClientsConfirmModal,
  BillingBulkCloseConfirmModal,
} from "@/features/billing/components/BillingListConfirmModals";
import { useBillingInvoiceStatusStore } from "@/features/billing/store/billing-invoice-status.store";
import { useRefreshBillingConsumption } from "@/features/billing/hooks/useRefreshBillingConsumption";
import { useBillingCsvExportStore } from "@/features/billing/store/billing-csv-export.store";
import { getBillClientsBatchPreview } from "@/features/billing/utils/billing-bill-clients.utils";
import { parseBillingCompetenceToYearMonth } from "@/features/billing/utils/billing-csv-export.utils";
import { refreshBillingConsumptionWithFeedback } from "@/features/billing/utils/billing-refresh.utils";
import { getCurrentMonth } from "@/features/billing/utils/billing-list.utils";
import { formatBillingCompetence } from "@/features/billing/utils/billing.utils";
import { NewClientDrawer } from "@/features/clients/components/NewClientDrawer";
import { useClientListInvoiceStatusStore } from "@/features/clients/store/client-list-invoice-status.store";
import { PrimaryButton } from "@/design-system/ui";
import { PageTitle } from "@/shared/components/PageTitle";
import { FinancialIcon } from "@/shared/components/sidebar/icons";
import { nucleusPrivatePageShellSpaceY6Class } from "@/shared/styles/prototypePageShell";
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import { MoreHorizontal } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import {
  FinancialTableConfigDrawer,
  type FinancialTableConfigDrawerHandle,
} from "./FinancialTableConfigDrawer";
import { FinancialTableColumnVisibilityProvider } from "./FinancialTableColumnVisibilityContext";
import { FinancialSummaryCards } from "./FinancialSummaryCards";
import { HierarchyOrderEditor } from "./HierarchyOrderEditor";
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
  const tableConfigDrawerRef = useRef<FinancialTableConfigDrawerHandle>(null);
  const [selectedClientIds, setSelectedClientIds] = useState<Set<string>>(() => new Set());
  const [isBulkCloseModalOpen, setIsBulkCloseModalOpen] = useState(false);
  const closeManyClients = useClientListInvoiceStatusStore((state) => state.closeMany);
  const showClientInvoiceSelection = query.hierarchy[0] === "client";
  const selectedClientInvoiceCount = selectedClientIds.size;
  const billingStatusRevision = useBillingInvoiceStatusStore((state) => state.byKey);
  const billClientsClosedInCompetence = useBillingInvoiceStatusStore(
    (state) => state.billClientsClosedInCompetence,
  );
  const currentCompetence = getCurrentMonth();
  const billClientsPreview = useMemo(() => {
    void billingStatusRevision;
    return getBillClientsBatchPreview(currentCompetence);
  }, [currentCompetence, billingStatusRevision]);
  const refreshConsumption = useRefreshBillingConsumption();
  const isExportingCsv = useBillingCsvExportStore((state) => state.isDownloading);
  const downloadCsv = useBillingCsvExportStore((state) => state.downloadCsv);
  const exportCompetence = useMemo(
    () => query.referenceMonth.slice(0, 7),
    [query.referenceMonth],
  );
  const isExportDisabled = !parseBillingCompetenceToYearMonth(exportCompetence);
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

  useEffect(() => {
    setSelectedClientIds(new Set());
  }, [query.hierarchy[0], visualizationGeneration]);

  const handleToggleClientInvoiceRow = useCallback((clientId: string, selected: boolean) => {
    setSelectedClientIds((previous) => {
      const next = new Set(previous);
      if (selected) next.add(clientId);
      else next.delete(clientId);
      return next;
    });
  }, []);

  const handleToggleAllEligibleClientInvoices = useCallback(
    (clientIds: string[], selected: boolean) => {
      setSelectedClientIds((previous) => {
        const next = new Set(previous);
        for (const clientId of clientIds) {
          if (selected) next.add(clientId);
          else next.delete(clientId);
        }
        return next;
      });
    },
    [],
  );

  const handleRefreshConsumption = useCallback(() => {
    void refreshBillingConsumptionWithFeedback({
      isPending: refreshConsumption.isPending,
      mutateAsync: () => refreshConsumption.mutateAsync(),
      setPage: () => undefined,
      refetch: async () => {
        setVisualizationGeneration((current) => current + 1);
      },
    });
  }, [refreshConsumption.isPending, refreshConsumption.mutateAsync]);

  const clientInvoiceSelection = useMemo(
    () =>
      showClientInvoiceSelection
        ? {
            selectedClientIds,
            onToggleRow: handleToggleClientInvoiceRow,
            onToggleAllEligible: handleToggleAllEligibleClientInvoices,
          }
        : undefined,
    [
      handleToggleAllEligibleClientInvoices,
      handleToggleClientInvoiceRow,
      selectedClientIds,
      showClientInvoiceSelection,
    ],
  );

  return (
    <FinancialTableColumnVisibilityProvider>
    <div className={nucleusPrivatePageShellSpaceY6Class}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 w-full text-left">
          <PageTitle icon={<FinancialIcon color="currentColor" />} label="Gestão Financeira" />
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {showClientInvoiceSelection && selectedClientInvoiceCount > 0 ? (
            <PrimaryButton
              className="shrink-0"
              onClick={() => setIsBulkCloseModalOpen(true)}
            >
              Aprovar faturas selecionadas ({selectedClientInvoiceCount})
            </PrimaryButton>
          ) : null}
          <PrimaryButton onClick={() => setIsNewClientDrawerOpen(true)}>Novo cliente</PrimaryButton>
          <FinancialFilters
            className="shrink-0"
            value={query}
            onChange={patchQuery}
            onClear={() =>
              patchQuery({ profitCenterIds: [], tagIds: [], appliedDrawerFilters: undefined })
            }
          />
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Button
                isIconOnly
                type="button"
                radius="sm"
                variant="bordered"
                color="default"
                className="h-10 min-w-10"
                aria-label="Mais ações da gestão financeira"
              >
                <MoreHorizontal size={18} className="text-gray-400" />
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              aria-label="Ações da gestão financeira"
              onAction={(key) => {
                if (key === "bill-clients") {
                  setIsBillClientsModalOpen(true);
                  return;
                }
                if (key === "configure-visualization") {
                  tableConfigDrawerRef.current?.open();
                  return;
                }
                if (key === "export-csv") {
                  void downloadCsv(exportCompetence);
                  return;
                }
                if (key === "refresh-consumption") {
                  handleRefreshConsumption();
                }
              }}
            >
              <DropdownItem key="bill-clients" className="text-[13px]">
                {faturarClientesLabel}
              </DropdownItem>
              <DropdownItem key="configure-visualization" className="text-[13px]">
                Configurar visualização
              </DropdownItem>
              <DropdownItem
                key="export-csv"
                className="text-[13px]"
                isDisabled={isExportDisabled && !isExportingCsv}
              >
                {isExportingCsv ? "Baixando..." : "Baixar CSV"}
              </DropdownItem>
              <DropdownItem
                key="refresh-consumption"
                className="text-[13px]"
                isDisabled={refreshConsumption.isPending}
              >
                {refreshConsumption.isPending ? "Atualizando..." : "Atualizar consumo"}
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
          <FinancialTableConfigDrawer
            ref={tableConfigDrawerRef}
            query={query}
            onQueryChange={patchQuery}
            showTrigger={false}
          />
        </div>
      </div>
      <HierarchyOrderEditor
        value={pendingHierarchy}
        onChange={setPendingHierarchy}
        onGenerate={generate}
        referenceMonth={query.referenceMonth}
      />
      <FinancialSummaryCards
        summary={summary}
        showTotals={query.showSummaryTotals === true}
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
        clientInvoiceSelection={clientInvoiceSelection}
      />
      <BillingBulkCloseConfirmModal
        isOpen={isBulkCloseModalOpen}
        selectedCount={selectedClientInvoiceCount}
        onClose={() => setIsBulkCloseModalOpen(false)}
        onConfirm={() => {
          closeManyClients(Array.from(selectedClientIds));
          setSelectedClientIds(new Set());
          setIsBulkCloseModalOpen(false);
        }}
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
    </FinancialTableColumnVisibilityProvider>
  );
}
