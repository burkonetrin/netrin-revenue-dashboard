import { DynamicTable } from "@/shared/components/DynamicTable";
import { TableListFooter } from "@/shared/components/table/TableListFooter";
import {
  isClientListCloseEligible,
  useClientListInvoiceStatusStore,
} from "@/features/clients/store/client-list-invoice-status.store";
import { resolveFinancialRowClientId } from "../utils/financialClientMock.utils";
import { Checkbox, Input, Spinner } from "@heroui/react";
import { ChevronRight, Search } from "lucide-react";
import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  consumePreservedFinancialTableScrollLeft,
  preserveFinancialTableScrollLeft,
  restoreFinancialTableScrollLeft,
} from "../utils/financialTableScroll.utils";
import {
  FINANCIAL_ACTIONS_COLUMN_ID,
  FINANCIAL_NAME_COLUMN_ID,
} from "./FinancialTableColumnVisibility";
import { useFinancialTableColumnVisibility } from "./FinancialTableColumnVisibilityContext";
import { resolveColumnConfigLevel } from "../utils/financialTableColumnGroups.utils";
import { FINANCIAL_TABLE_SCROLL_ROOT_ATTR } from "./FinancialMetricsViewportFrame";
import type {
  CostManagementBreadcrumb,
  CostManagementLevelResult,
  CostManagementRow,
} from "../types/costManagement.types";
import { isFinancialRowExpandable, isManualInvoiceRow } from "../utils/financialAccordion";
import {
  buildTableRows,
  financialLevelLabels,
  FINANCIAL_CLIENT_INVOICE_SELECT_COLUMN_ID,
  getFinancialColumns,
  getProjectsManualColumns,
  isDrillableRow,
  type FinancialClientInvoiceSelectionConfig,
  type FinancialTableRow,
} from "./financialAnalyticsTable.helpers";

interface FinancialAnalyticsTableProps {
  result: CostManagementLevelResult;
  referenceMonth: string;
  competenceRange: { from: string; to: string };
  search: string;
  showVariations: boolean;
  isLoading?: boolean;
  onSearchChange: (search: string) => void;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange: (sortBy: string, sortDirection: "asc" | "desc") => void;
  onPageChange: (page: number) => void;
  onDrillDown: (row: CostManagementRow) => void;
  onBreadcrumbClick: (index: number) => void;
  isProjectsManualList?: boolean;
  panelMode?: boolean;
  isRowExpanded?: (row: CostManagementRow) => boolean;
  expandedContent?: (row: CostManagementRow) => ReactNode;
  onExpandedChange?: (key: string | number, expanded: boolean) => void;
  /** Tabelas aninhadas no acordeão usam o scroll horizontal do nível raiz. */
  inheritHorizontalScroll?: boolean;
  accordionPanelDepth?: number;
  clientInvoiceSelection?: FinancialClientInvoiceSelectionConfig;
}

export function FinancialAnalyticsTable({
  result,
  referenceMonth,
  competenceRange,
  search,
  showVariations,
  isLoading,
  onSearchChange,
  sortBy,
  sortDirection,
  onSortChange,
  onPageChange,
  onDrillDown,
  onBreadcrumbClick,
  isProjectsManualList = false,
  panelMode = false,
  isRowExpanded = () => false,
  expandedContent,
  onExpandedChange,
  inheritHorizontalScroll = false,
  accordionPanelDepth = 0,
  clientInvoiceSelection,
}: FinancialAnalyticsTableProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const rows = buildTableRows(result, !isProjectsManualList || result.rows.data.length > 0);
  const clientInvoiceStatusRevision = useClientListInvoiceStatusStore(
    (state) => state.revision,
  );
  const activeClientInvoiceSelection =
    clientInvoiceSelection && result.level === "client" ? clientInvoiceSelection : undefined;
  const columns = isProjectsManualList
    ? getProjectsManualColumns()
    : getFinancialColumns(
        result.level,
        showVariations,
        referenceMonth,
        competenceRange,
        activeClientInvoiceSelection,
      ).map(
        (column) =>
          panelMode
            ? {
                ...column,
                label:
                  column.label === "Consultas bilhetadas"
                    ? "Bilhetadas"
                    : column.label === "Consultas não bilhetadas"
                      ? "Não bilhetadas"
                      : column.label,
              }
            : column,
      );
  const handleRowClick = (row: FinancialTableRow) => {
    if (isDrillableRow(row, result)) onDrillDown(row);
  };
  const expandable =
    panelMode &&
    !result.isLastLevel &&
    rows.some((row) => isFinancialRowExpandable(row, result));
  const columnConfigLevel = resolveColumnConfigLevel(result.level, isProjectsManualList);
  const { isColumnVisible } = useFinancialTableColumnVisibility();

  const eligibleClientIds = useMemo(() => {
    if (!activeClientInvoiceSelection) return [];
    return rows
      .filter((row) => !row.isTotal && !isManualInvoiceRow(row))
      .map((row) => resolveFinancialRowClientId(row))
      .filter((clientId) => isClientListCloseEligible(clientId));
  }, [activeClientInvoiceSelection, clientInvoiceStatusRevision, rows]);

  const selectionHeaderChecked =
    eligibleClientIds.length > 0 &&
    eligibleClientIds.every((clientId) =>
      activeClientInvoiceSelection?.selectedClientIds.has(clientId),
    );
  const selectionHeaderIndeterminate =
    !selectionHeaderChecked &&
    eligibleClientIds.some((clientId) =>
      activeClientInvoiceSelection?.selectedClientIds.has(clientId),
    );

  const tableColumns = useMemo(() => {
    const mapped = columns.map((column) => {
      const resultCountLabel = ` (${result.rows.pagination.totalRecords} resultados)`;
      let panelHeaderLabel: string | undefined;
      if (rows.length > 0 && column.id === FINANCIAL_NAME_COLUMN_ID) {
        panelHeaderLabel = isProjectsManualList
          ? "Faturas manuais"
          : `${financialLevelLabels[result.level]}${resultCountLabel}`;
      }
      const nextColumn = {
        ...column,
        ...(panelHeaderLabel ? { label: panelHeaderLabel } : {}),
        headerClassName:
          column.id === FINANCIAL_ACTIONS_COLUMN_ID
            ? `${column.headerClassName ?? ""} text-center`.trim()
            : column.align === "center"
              ? (column.headerClassName ?? "")
              : `${column.headerClassName ?? ""} text-left`,
        render: column.render,
      };
      if (
        column.id === FINANCIAL_CLIENT_INVOICE_SELECT_COLUMN_ID &&
        activeClientInvoiceSelection
      ) {
        return {
          ...nextColumn,
          label: (
            <Checkbox
              radius="sm"
              isSelected={selectionHeaderChecked}
              isIndeterminate={selectionHeaderIndeterminate}
              isDisabled={eligibleClientIds.length === 0}
              onValueChange={(selected) => {
                activeClientInvoiceSelection?.onToggleAllEligible(eligibleClientIds, selected);
              }}
              aria-label="Selecionar todas as faturas elegíveis"
            />
          ),
        };
      }
      return nextColumn;
    });
    return mapped.filter((column) =>
      column.id === FINANCIAL_CLIENT_INVOICE_SELECT_COLUMN_ID ||
      isColumnVisible(columnConfigLevel, String(column.id)),
    );
  }, [
    activeClientInvoiceSelection,
    columnConfigLevel,
    columns,
    eligibleClientIds,
    isColumnVisible,
    isProjectsManualList,
    result.level,
    result.rows.pagination.totalRecords,
    rows.length,
    selectionHeaderChecked,
    selectionHeaderIndeterminate,
  ]);

  const activeSortDescriptor =
    sortBy && isColumnVisible(columnConfigLevel, sortBy)
      ? {
          column: sortBy,
          direction: sortDirection === "desc" ? ("descending" as const) : ("ascending" as const),
        }
      : undefined;

  useLayoutEffect(() => {
    const preserved = consumePreservedFinancialTableScrollLeft();
    if (preserved == null) return;
    restoreFinancialTableScrollLeft(sectionRef.current, preserved);
    const frame = requestAnimationFrame(() => {
      restoreFinancialTableScrollLeft(sectionRef.current, preserved);
    });
    return () => cancelAnimationFrame(frame);
  }, [rows, sortBy, sortDirection, isLoading, result.level]);

  const handleSortChange = (columnId: string, direction: "asc" | "desc") => {
    preserveFinancialTableScrollLeft(sectionRef.current);
    onSortChange(columnId, direction);
  };

  const showLoadingPlaceholder = panelMode && isLoading && rows.length === 0;

  return (
    <section
      ref={sectionRef}
      aria-label="Tabela analítica"
      className="financial-analytics-table"
    >
      <div className="mb-4 space-y-3">
        {!panelMode || rows.length === 0 ? (
          <nav
            aria-label={panelMode ? "Nível financeiro" : "Breadcrumb financeiro"}
            className="flex flex-wrap items-center gap-1 text-sm text-default-500"
          >
            {!panelMode
              ? result.breadcrumbs.map((breadcrumb, index) => (
                  <Breadcrumb
                    key={`${breadcrumb.level}-${breadcrumb.entity.value}`}
                    breadcrumb={breadcrumb}
                    onClick={() => onBreadcrumbClick(index)}
                  />
                ))
              : null}
            <span className="font-semibold text-default-800">
              {isProjectsManualList ? "Faturas manuais" : financialLevelLabels[result.level]}
              {isProjectsManualList ? null : (
                <span className="font-normal text-default-500">
                  {" "}
                  ({result.rows.pagination.totalRecords} resultados)
                </span>
              )}
            </span>
          </nav>
        ) : null}
        {isProjectsManualList ? null : (
          <Input
            aria-label={`Pesquisar por ${financialLevelLabels[result.level].slice(0, -1).toLocaleLowerCase("pt-BR")}`}
            size="sm"
            value={search}
            onValueChange={onSearchChange}
            placeholder={`Pesquisar por ${financialLevelLabels[result.level].slice(0, -1).toLocaleLowerCase("pt-BR")}`}
            startContent={<Search size={16} />}
            className="max-w-xs"
            classNames={{ base: "h-10", inputWrapper: "h-10", input: "text-sm" }}
          />
        )}
      </div>
      {showLoadingPlaceholder ? (
        <div className="flex h-14 items-center justify-center">
          <Spinner label="Carregando..." color="primary" />
        </div>
      ) : (
        <div
          className={
            inheritHorizontalScroll ? "min-w-0 overflow-x-visible" : "overflow-x-auto"
          }
          {...(inheritHorizontalScroll ? {} : { [FINANCIAL_TABLE_SCROLL_ROOT_ATTR]: "" })}
        >
        <DynamicTable
          columns={tableColumns}
          data={rows}
          keyExtractor={(row) => (row.isTotal ? "total" : (row.entity.value ?? row.entity.label))}
          emptyMessage="Nenhum dado encontrado para os filtros selecionados."
          isLoading={isLoading}
          onRowClick={panelMode ? undefined : handleRowClick}
          isRowClickable={(row) =>
            isDrillableRow(row, result) || isFinancialRowExpandable(row, result)
          }
          isRowExpandable={(row) => isFinancialRowExpandable(row, result)}
          expandable={expandable}
          expandButtonLabel="nível"
          expandColumnHeaderEndContent={undefined}
          expandedRowKeys={
            expandable
              ? new Set(
                  rows
                    .filter((row) => isFinancialRowExpandable(row, result))
                    .filter((row) => isRowExpanded(row))
                    .map((row) => row.entity.value ?? row.entity.label),
                )
              : undefined
          }
          expandedContent={panelMode ? (row) => expandedContent?.(row) : undefined}
          expandedRowCellClassName={
            panelMode ? "relative p-0 align-top bg-gray-50" : undefined
          }
          expandedContentClassName={
            panelMode
              ? `box-border min-w-0 border-l border-[#38BDF8] pb-3 pl-3 pt-3 ${
                  accordionPanelDepth >= 1 ? "pr-0" : "pr-3"
                }`
              : undefined
          }
          onExpandedChange={panelMode ? onExpandedChange : undefined}
          sortDescriptor={activeSortDescriptor}
          onSortChange={({ column, direction }) =>
            handleSortChange(
              String(column),
              direction === "descending" ? "desc" : "asc",
            )
          }
          classNames={{
            wrapper: "min-w-max",
            table: "border-collapse border-spacing-0 min-w-full",
            th: "bg-default-100 text-left text-xs font-semibold text-default-600 whitespace-nowrap",
            td: panelMode
              ? "min-h-[58px] align-top border-b border-default-100 bg-white py-3.5 text-left text-xs whitespace-nowrap"
              : "min-h-[58px] align-top border-b border-default-100 py-3.5 text-left text-xs whitespace-nowrap",
          }}
        />
        </div>
      )}
      {panelMode ? null : (
        <div className="mt-4 flex justify-end">
          <TableListFooter
            shownCount={result.rows.data.length}
            totalCount={result.rows.pagination.totalRecords}
            entityLabel={
              isProjectsManualList
                ? "faturas manuais"
                : financialLevelLabels[result.level].toLocaleLowerCase("pt-BR")
            }
            page={result.rows.pagination.page}
            totalPages={result.rows.pagination.totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </section>
  );
}

function Breadcrumb({
  breadcrumb,
  onClick,
}: { breadcrumb: CostManagementBreadcrumb; onClick: () => void }) {
  return (
    <>
      <button type="button" className="cursor-pointer hover:text-primary" onClick={onClick}>
        {breadcrumb.entity.label}
      </button>
      <ChevronRight size={16} aria-hidden className="text-default-400" />
    </>
  );
}