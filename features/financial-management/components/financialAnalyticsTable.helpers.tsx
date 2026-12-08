import { ClientStatusChip } from "@/components/clientes-mock-hero/MockChips";
import { fmt } from "@/clientesDashboardMockFormat";
import { FinancialMetricInfoTooltip } from "./FinancialMetricInfoTooltip";
import {
  FinancialClientActionsCell,
  FinancialClientBillableCell,
  FinancialClientConsumptionCell,
  FinancialClientInvoiceStatusCell,
  FinancialClientRevenueCell,
} from "./FinancialClientTableCells";
import { FinancialMetricMonthlyCompositionIcon } from "./FinancialMetricMonthlyCompositionIcon";
import type { ColumnConfig } from "@/shared/components/DynamicTable/types";
import {
  FinancialContractNameCell,
  FinancialFranchiseConsumptionCell,
  FinancialFranchiseDetailsCell,
  FinancialFranchiseExcedenteCell,
  FinancialFranchiseNameCell,
  FinancialFranchiseProductCell,
  FinancialFranchiseProfitCenterCell,
  FinancialFranchiseTipoCell,
  FinancialFranchiseValorCell,
  FinancialHierarchyMoneyCell,
  FinancialHierarchyStatusCell,
  FinancialHierarchyTextCell,
  hierarchyCellSublineClass,
} from "./financialHierarchyCells";
import { isClientListCloseEligible } from "@/features/clients/store/client-list-invoice-status.store";
import { resolveFinancialRowClientId } from "../utils/financialClientMock.utils";
import { Checkbox } from "@heroui/react";
import type { ReactNode } from "react";
import { formatCurrency4 } from "@/shared/utils/currency";
import { TrendingDown, TrendingUp } from "lucide-react";
import type {
  CostManagementLevel,
  CostManagementLevelResult,
  CostManagementMetrics,
  CostManagementRow,
} from "../types/costManagement.types";
import { isManualInvoiceRow } from "../utils/financialAccordion";
import {
  formatCount,
  formatCurrency,
  formatDecimal,
  formatPercent,
  getVariationPresentation,
} from "../utils/financialFormatters";
import { FinancialWorkflowSplitTooltipContent } from "./FinancialWorkflowSplitTooltip";
import {
  formatFinancialCompetenceShort,
  formatFinancialReferenceRangeLabel,
} from "../utils/financialCompetenceLabel.utils";

export const financialLevelLabels: Record<CostManagementLevel, string> = {
  client: "Clientes",
  contract: "Contratos",
  product: "Produtos",
  background_check_model: "Modelos Background Check",
  workflow_child_deductible: "Franquias Workflow (filhas)",
  deductible: "Franquias",
  data_source: "Fontes",
  provider: "Fornecedores",
};

export type FinancialTableRow = CostManagementRow & { isTotal?: boolean };

export const FINANCIAL_CLIENT_INVOICE_SELECT_COLUMN_ID = "__client_invoice_select__";

export type FinancialClientInvoiceSelectionConfig = {
  selectedClientIds: Set<string>;
  onToggleRow: (clientId: string, selected: boolean) => void;
  onToggleAllEligible: (clientIds: string[], selected: boolean) => void;
};

export function buildTableRows(
  result: CostManagementLevelResult,
  includeTotal = true,
): FinancialTableRow[] {
  void includeTotal;
  return result.rows.data;
}

export function isDrillableRow(row: FinancialTableRow, result: CostManagementLevelResult) {
  if (row.rowKind === "workflow_parent") return false;
  return !row.isTotal && !isManualInvoiceRow(row) && row.isClickable && !result.isLastLevel;
}

const WORKFLOW_SPLIT_METRIC_KEYS = new Set([
  "cost",
  "revenue",
  "billableConsultations",
  "nonBillableConsultations",
  "cacheConsultations",
  "unitCost",
  "unitRevenue",
]);

const PRIMARY_MONTHLY_COMPOSITION_METRICS = new Set([
  "cost",
  "markup",
  "directMargin",
  "billableConsultations",
  "nonBillableConsultations",
  "cacheConsultations",
  "defaultCost",
]);

export function MetricValue({
  value,
  variation,
  secondaryValue,
  showVariation,
  manualInvoiceRevenue,
  manualInvoiceTooltipLabel,
  workflowSplit,
  workflowMetricKey,
  referenceMonth,
  entityLabel = "",
  primaryCompositionMetricKey,
  kind = "currency",
  secondaryKind = "currency",
  footnote,
}: {
  value: string | number | null | undefined;
  variation?: string | null;
  secondaryValue?: string | number | null | undefined;
  showVariation: boolean;
  manualInvoiceRevenue?: string | null;
  manualInvoiceTooltipLabel?: string;
  workflowSplit?: CostManagementRow["workflowSplit"];
  workflowMetricKey?: string;
  referenceMonth?: string;
  entityLabel?: string;
  primaryCompositionMetricKey?: string;
  kind?: "currency" | "currency4" | "count" | "percent" | "decimal";
  secondaryKind?: "currency" | "count" | "percent";
  footnote?: ReactNode;
}) {
  const formatted =
    value === null || value === undefined
      ? "—"
      : kind === "count"
        ? formatCount(Number(value))
        : kind === "decimal"
          ? formatDecimal(String(value))
          : kind === "percent"
            ? formatPercent(String(value))
            : kind === "currency4"
              ? formatCurrency4(String(value))
              : formatCurrency(String(value));
  const secondaryFormatted =
    secondaryValue === null || secondaryValue === undefined
      ? null
      : secondaryKind === "count"
        ? formatCount(Number(secondaryValue))
        : secondaryKind === "percent"
          ? formatPercent(String(secondaryValue))
          : formatCurrency(String(secondaryValue));
  const presentation = getVariationPresentation(variation ?? null);
  const manualRevenueValue =
    manualInvoiceRevenue === null || manualInvoiceRevenue === undefined
      ? null
      : Number(manualInvoiceRevenue);
  const hasManualInvoiceRevenue =
    manualRevenueValue !== null && Number.isFinite(manualRevenueValue) && manualRevenueValue > 0;
  const hasWorkflowSplitTooltip = Boolean(
    workflowSplit &&
      workflowMetricKey &&
      WORKFLOW_SPLIT_METRIC_KEYS.has(workflowMetricKey),
  );
  const showPrimaryComposition =
    primaryCompositionMetricKey &&
    PRIMARY_MONTHLY_COMPOSITION_METRICS.has(primaryCompositionMetricKey);
  const metricInfoTooltip = (tooltip: ReactNode, ariaLabel?: string) => (
    <span
      className="inline-flex"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
      role="presentation"
    >
      <FinancialMetricInfoTooltip content={tooltip} ariaLabel={ariaLabel} />
    </span>
  );

  return (
    <div className="w-full min-w-0 text-xs text-default-700">
      <div className="flex min-w-0 flex-nowrap items-center gap-1">
        <span className="whitespace-nowrap">{formatted ?? "—"}</span>
        {hasManualInvoiceRevenue
          ? metricInfoTooltip(
              `Faturas manuais incluídas na receita: ${formatCurrency(String(manualInvoiceRevenue))}`,
              manualInvoiceTooltipLabel ?? "Informações sobre faturas manuais",
            )
          : null}
        {hasWorkflowSplitTooltip
          ? metricInfoTooltip(
              <FinancialWorkflowSplitTooltipContent
                metricKey={workflowMetricKey!}
                kind={kind}
                withWorkflow={workflowSplit!.withWorkflow}
                withoutWorkflow={workflowSplit!.withoutWorkflow}
              />,
              "Com Workflow e Sem Workflow",
            )
          : null}
        {showPrimaryComposition ? (
          <FinancialMetricMonthlyCompositionIcon
            value={value}
            referenceMonth={referenceMonth}
            entityLabel={entityLabel}
            metricKey={primaryCompositionMetricKey!}
            kind={kind}
          />
        ) : null}
        {showVariation && presentation !== "hidden" ? (
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 text-xs whitespace-nowrap ${presentation === "increase" ? "text-success-600" : "text-danger-500"}`}
          >
            {presentation === "increase" ? (
              <TrendingUp size={14} aria-hidden />
            ) : (
              <TrendingDown size={14} aria-hidden />
            )}
            {formatPercent(variation ?? null)}
          </span>
        ) : null}
      </div>
      {secondaryFormatted ? (
        <span className={hierarchyCellSublineClass}>
          {secondaryFormatted}
          {secondaryKind === "currency" ? " un." : ""}
        </span>
      ) : null}
      {footnote ? <div className="mt-0.5 whitespace-nowrap">{footnote}</div> : null}
    </div>
  );
}

/** Cabeçalhos padrão da Gestão Financeira (DynamicTable). */
function gfHierarchyHeaderClass(extra = "") {
  return [`whitespace-nowrap`, extra].filter(Boolean).join(" ");
}

/** Células de corpo alinhadas ao mock da aba Clientes. */
const mockHierarchyCellClass =
  "px-4 py-3.5 align-top bg-white border-b border-zinc-100 text-[13px] text-zinc-900 whitespace-nowrap";

const mockHierarchyCellClassCenter = `${mockHierarchyCellClass} text-center`;

export type FinancialCompetenceRange = { from: string; to: string };

function dedupeFinancialColumnsById(
  columns: ColumnConfig<FinancialTableRow>[],
): ColumnConfig<FinancialTableRow>[] {
  const seen = new Set<string>();
  return columns.filter((column) => {
    const id = String(column.id);
    if (seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
}

function FinancialCompetenceCell({
  referenceMonth,
  competenceRange,
}: {
  referenceMonth: string;
  competenceRange: FinancialCompetenceRange;
}) {
  return (
    <span>
      <span className="block whitespace-nowrap text-xs font-medium text-default-700">
        {formatFinancialCompetenceShort(referenceMonth)}
      </span>
      <span className={hierarchyCellSublineClass}>
        {formatFinancialReferenceRangeLabel(competenceRange.from, competenceRange.to)}
      </span>
    </span>
  );
}

function ltvReferenceColumns(
  useMockBodyCell: boolean,
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
): ColumnConfig<FinancialTableRow>[] {
  const cellClassName = useMockBodyCell ? mockHierarchyCellClass : "text-left align-top";
  return [
    {
      id: "ltv",
      label: "LTV",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName,
      sortable: true,
      render: (_, row) =>
        row.context?.ltv != null ? (
          <span className="whitespace-nowrap">{fmt(row.context.ltv)}</span>
        ) : (
          "—"
        ),
    },
    {
      id: "competence",
      label: "Competência",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName,
      render: () => (
        <FinancialCompetenceCell
          referenceMonth={referenceMonth}
          competenceRange={competenceRange}
        />
      ),
    },
  ];
}

function defaultNameColumn(label = "Nome"): ColumnConfig<FinancialTableRow> {
  return {
    id: "name",
    label,
    align: "start",
    headerClassName: "min-w-[200px]",
    cellClassName: "text-left align-top",
    render: (_, row) => (
      <span className="whitespace-normal wrap-break-word text-xs font-medium text-default-700">
        {row.entity.label}
      </span>
    ),
  };
}

function clientLevelColumns(
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
): ColumnConfig<FinancialTableRow>[] {
  return [
    {
      id: "status",
      label: "Status",
      align: "start",
      headerClassName: "whitespace-nowrap w-[100px]",
      cellClassName: "text-left align-top whitespace-nowrap",
      render: (_, row) => (
        <ClientStatusChip ativo={row.context?.statusActive !== false} />
      ),
    },
    {
      id: "name",
      label: "Cliente",
      align: "start",
      headerClassName: "min-w-[220px]",
      cellClassName: "text-left align-top whitespace-nowrap",
      render: (_, row) => motionlessNameColumn({ row, subline: row.context?.cnpj }),
    },
    {
      id: "products",
      label: "Produtos",
      align: "start",
      headerClassName: "whitespace-nowrap",
      cellClassName: "text-left align-top whitespace-nowrap",
      sortable: true,
      render: (_, row) => {
        const count = row.context?.productsCount ?? 0;
        const labels = row.context?.productsLabels ?? [];
        if (count === 0) return "—";
        return (
          <div className="flex items-center gap-1.5 flex-nowrap">
            <span className="text-xs text-default-700">{count}</span>
            {labels.length > 0 ? (
              <FinancialMetricInfoTooltip
                content={
                  <ul className="list-none m-0 p-0 space-y-0.5">
                    {labels.map((product) => (
                      <li key={product}>{product}</li>
                    ))}
                  </ul>
                }
              />
            ) : null}
          </div>
        );
      },
    },
    ...ltvReferenceColumns(false, referenceMonth, competenceRange),
  ];
}

function hierarchyTableStatusColumn(
  cellClassName: string,
): ColumnConfig<FinancialTableRow> {
  return {
    id: "status",
    label: "Status",
    align: "start",
    headerClassName: gfHierarchyHeaderClass("whitespace-nowrap w-[100px]"),
    cellClassName,
    render: (_, row) => <FinancialHierarchyStatusCell row={row} />,
  };
}

const CONSUMPTION_PERIOD_COLUMN_LABEL = "Consumo no período";

function gfConsumptionTotalColumn(
  id: string,
  cellClassName: string,
): ColumnConfig<FinancialTableRow> {
  return {
    id,
    label: CONSUMPTION_PERIOD_COLUMN_LABEL,
    align: "start",
    headerClassName: gfHierarchyHeaderClass(),
    cellClassName,
    sortable: true,
    render: (_, row) =>
      isManualInvoiceRow(row) ? null : <FinancialClientConsumptionCell row={row} />,
  };
}

function contractLevelColumns(
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
): ColumnConfig<FinancialTableRow>[] {
  return [
    hierarchyTableStatusColumn(mockHierarchyCellClass),
    {
      id: "name",
      label: "Contrato",
      align: "start",
      headerClassName: gfHierarchyHeaderClass("min-w-[200px]"),
      cellClassName: mockHierarchyCellClass,
      render: (_, row) => <FinancialContractNameCell row={row} />,
    },
    {
      id: "imposto",
      label: "Imposto",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName: mockHierarchyCellClass,
      render: (_, row) => <FinancialHierarchyTextCell value={row.context?.imposto} />,
    },
    {
      id: "minimo",
      label: "Valor mínimo",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName: mockHierarchyCellClass,
      sortable: true,
      render: (_, row) => <FinancialHierarchyMoneyCell value={row.context?.minimo} />,
    },
    ...ltvReferenceColumns(true, referenceMonth, competenceRange),
    gfConsumptionTotalColumn("contractConsumption", mockHierarchyCellClass),
  ];
}

function deductibleFranchiseConsumptionColumn(
  referenceMonth: string,
): ColumnConfig<FinancialTableRow> {
  return {
    id: "franchiseConsumption",
    label: CONSUMPTION_PERIOD_COLUMN_LABEL,
    align: "start",
    headerClassName: gfHierarchyHeaderClass(),
    cellClassName: mockHierarchyCellClass,
    sortable: true,
    render: (_, row) => (
      <FinancialFranchiseConsumptionCell row={row} referenceMonth={referenceMonth} />
    ),
  };
}

function deductibleLevelColumns(
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
): ColumnConfig<FinancialTableRow>[] {
  return [
    hierarchyTableStatusColumn(mockHierarchyCellClass),
    {
      id: "name",
      label: "Franquia",
      align: "start",
      headerClassName: gfHierarchyHeaderClass("min-w-[200px]"),
      cellClassName: mockHierarchyCellClass,
      render: (_, row) => <FinancialFranchiseNameCell row={row} />,
    },
    {
      id: "franchiseType",
      label: "Tipo",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName: mockHierarchyCellClass,
      render: (_, row) => <FinancialFranchiseTipoCell row={row} />,
    },
    {
      id: "profitCenter",
      label: "Centro de lucro",
      align: "start",
      headerClassName: gfHierarchyHeaderClass("min-w-[140px]"),
      cellClassName: mockHierarchyCellClass,
      render: (_, row) => <FinancialFranchiseProfitCenterCell context={row.context} />,
    },
    {
      id: "product",
      label: "Produto",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName: mockHierarchyCellClass,
      render: (_, row) => <FinancialFranchiseProductCell context={row.context} />,
    },
    ...ltvReferenceColumns(true, referenceMonth, competenceRange),
    {
      id: "franchiseValue",
      label: "Contratado",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName: mockHierarchyCellClass,
      sortable: true,
      render: (_, row) => <FinancialFranchiseValorCell row={row} />,
    },
    {
      id: "excedente",
      label: "Excedente",
      align: "start",
      headerClassName: gfHierarchyHeaderClass(),
      cellClassName: mockHierarchyCellClass,
      sortable: true,
      render: (_, row) => <FinancialFranchiseExcedenteCell context={row.context} />,
    },
    deductibleFranchiseConsumptionColumn(referenceMonth),
  ];
}

function deductibleDetailsColumn(): ColumnConfig<FinancialTableRow> {
  return {
    id: "details",
    label: "Detalhes",
    align: "start",
    headerClassName: gfHierarchyHeaderClass(),
    cellClassName: mockHierarchyCellClassCenter,
    render: (_, row) => <FinancialFranchiseDetailsCell row={row} />,
  };
}

function motionlessNameColumn({
  row,
  subline,
}: {
  row: FinancialTableRow;
  subline?: string;
}) {
  return (
    <span>
      <span className="block text-xs font-medium text-default-700">{row.entity.label}</span>
      {subline ? <span className={hierarchyCellSublineClass}>{subline}</span> : null}
    </span>
  );
}

function clientInvoiceSelectionColumn(
  selection: FinancialClientInvoiceSelectionConfig,
): ColumnConfig<FinancialTableRow> {
  return {
    id: FINANCIAL_CLIENT_INVOICE_SELECT_COLUMN_ID,
    label: "",
    width: 48,
    headerClassName: gfHierarchyHeaderClass("w-12"),
    cellClassName: "text-left align-top",
    render: (_, row) => {
      if (row.isTotal || isManualInvoiceRow(row)) return null;
      const clientId = resolveFinancialRowClientId(row);
      const closeEligible = isClientListCloseEligible(clientId);
      return (
        <Checkbox
          radius="sm"
          isSelected={selection.selectedClientIds.has(clientId)}
          isDisabled={!closeEligible}
          onValueChange={(checked) => selection.onToggleRow(clientId, checked)}
          aria-label={`Selecionar ${row.entity.label}`}
          onClick={(event) => event.stopPropagation()}
        />
      );
    },
  };
}

export function getFinancialColumns(
  level: CostManagementLevel,
  showVariations: boolean,
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
  clientInvoiceSelection?: FinancialClientInvoiceSelectionConfig,
): ColumnConfig<FinancialTableRow>[] {
  const showWorkflowSplitInMetrics =
    level !== "deductible" && level !== "workflow_child_deductible";
  const metric = (
    label: string,
    key: keyof CostManagementMetrics,
    variation?: keyof CostManagementMetrics,
    kind?: "currency" | "currency4" | "count" | "percent" | "decimal",
    secondaryKey?: keyof CostManagementMetrics,
    secondaryKind?: "currency" | "count" | "percent",
  ): ColumnConfig<FinancialTableRow> => {
    const keyName = String(key);
    const primaryCompositionMetricKey = PRIMARY_MONTHLY_COMPOSITION_METRICS.has(keyName)
      ? keyName
      : undefined;

    return {
      id: key,
      label,
      align: "start",
      cellClassName: "text-left align-top whitespace-nowrap",
      sortable: true,
      render: (_, row) =>
        isManualInvoiceRow(row) && key !== "revenue" ? null : (
          <MetricValue
            value={row.metrics[key] as string | number | null | undefined}
            variation={variation ? (row.metrics[variation] as string | null | undefined) : null}
            secondaryValue={
              secondaryKey
                ? (row.metrics[secondaryKey] as string | number | null | undefined)
                : null
            }
            manualInvoiceRevenue={key === "revenue" ? row.metrics.manualInvoiceRevenue : null}
            manualInvoiceTooltipLabel={`Informações sobre faturas manuais incluídas na receita de ${row.entity.label}`}
            workflowSplit={showWorkflowSplitInMetrics ? row.workflowSplit : undefined}
            workflowMetricKey={keyName}
            referenceMonth={referenceMonth}
            entityLabel={row.entity.label}
            primaryCompositionMetricKey={primaryCompositionMetricKey}
            showVariation={isManualInvoiceRow(row) ? false : showVariations}
            kind={kind}
            secondaryKind={secondaryKind}
          />
        ),
    };
  };
  if (level === "deductible") {
    return [
      ...deductibleLevelColumns(referenceMonth, competenceRange),
      metric("Receita", "revenue", "revenueVariationPercent", "currency", "unitRevenue"),
      metric("Custo", "cost", "costVariationPercent", "currency", "unitCost"),
      metric(
        "Margem",
        "directMargin",
        "directMarginVariationPercent",
        "currency",
        "directMarginPercent",
        "percent",
      ),
      metric("Markup", "markup", "markupVariationPercent", "decimal"),
      metric(
        "Bilhetadas",
        "billableConsultations",
        "billableConsultationsVariationPercent",
        "count",
      ),
      metric(
        "Não bilhetadas",
        "nonBillableConsultations",
        "nonBillableConsultationsVariationPercent",
        "count",
      ),
      metric("Cache", "cacheConsultations", "cacheConsultationsVariationPercent", "count"),
      deductibleDetailsColumn(),
    ];
  }
  const leadingColumns: ColumnConfig<FinancialTableRow>[] =
    level === "client"
      ? clientLevelColumns(referenceMonth, competenceRange)
      : level === "contract"
        ? contractLevelColumns(referenceMonth, competenceRange)
        : [defaultNameColumn(), ...ltvReferenceColumns(false, referenceMonth, competenceRange)];

  const costMetricColumn = metric(
    "Custo",
    "cost",
    "costVariationPercent",
    "currency",
    "unitCost",
  );
  const revenueMetricColumn = metric(
    "Receita",
    "revenue",
    "revenueVariationPercent",
    "currency",
    "unitRevenue",
  );

  const sharedMetricColumns: ColumnConfig<FinancialTableRow>[] = [
    costMetricColumn,
    metric(
      "Margem direta",
      "directMargin",
      "directMarginVariationPercent",
      "currency",
      "directMarginPercent",
      "percent",
    ),
    metric("Markup", "markup", "markupVariationPercent", "decimal"),
    metric(
      "Consultas não bilhetadas",
      "nonBillableConsultations",
      "nonBillableConsultationsVariationPercent",
      "count",
    ),
    metric("Cache", "cacheConsultations", "cacheConsultationsVariationPercent", "count"),
  ];

  const clientRevenueColumn: ColumnConfig<FinancialTableRow> = {
    id: "revenue",
    label: "Receita",
    align: "start",
    cellClassName: "text-left align-top whitespace-nowrap",
    sortable: true,
    render: (_, row) =>
      isManualInvoiceRow(row) ? null : (
        <FinancialClientRevenueCell
          row={row}
          showVariations={showVariations}
          referenceMonth={referenceMonth}
        />
      ),
  };

  const clientInvoiceStatusColumn: ColumnConfig<FinancialTableRow> = {
    id: "invoiceStatus",
    label: "Status da fatura",
    align: "start",
    headerClassName: gfHierarchyHeaderClass(),
    cellClassName: "text-left align-top whitespace-nowrap",
    render: (_, row) =>
      isManualInvoiceRow(row) ? null : <FinancialClientInvoiceStatusCell row={row} />,
  };

  const clientBillableColumn: ColumnConfig<FinancialTableRow> = {
    id: "billableConsultations",
    label: "Consultas bilhetadas",
    align: "start",
    cellClassName: "text-left align-top whitespace-nowrap",
    sortable: true,
    render: (_, row) =>
      isManualInvoiceRow(row) ? null : (
        <FinancialClientBillableCell
          row={row}
          showVariations={showVariations}
          referenceMonth={referenceMonth}
        />
      ),
  };

  const clientConsumptionColumn = gfConsumptionTotalColumn(
    "clientConsumption",
    "text-left align-top whitespace-nowrap",
  );

  const clientActionsColumn: ColumnConfig<FinancialTableRow> = {
    id: "actions",
    label: "Ações",
    align: "center",
    headerClassName: gfHierarchyHeaderClass("w-14"),
    cellClassName: mockHierarchyCellClassCenter,
    render: (_, row) => <FinancialClientActionsCell row={row} />,
  };

  const clientColumns: ColumnConfig<FinancialTableRow>[] =
    level === "client"
      ? [
          ...leadingColumns,
          clientConsumptionColumn,
          clientRevenueColumn,
          sharedMetricColumns[0],
          clientInvoiceStatusColumn,
          ...sharedMetricColumns.slice(1, 3),
          clientBillableColumn,
          ...sharedMetricColumns.slice(3),
          clientActionsColumn,
        ]
      : [];

  const columns: ColumnConfig<FinancialTableRow>[] =
    level === "client"
      ? clientInvoiceSelection
        ? [clientInvoiceSelectionColumn(clientInvoiceSelection), ...clientColumns]
        : clientColumns
      : [
          ...leadingColumns,
          revenueMetricColumn,
          costMetricColumn,
          ...sharedMetricColumns.slice(1, 3),
          metric(
            "Consultas bilhetadas",
            "billableConsultations",
            "billableConsultationsVariationPercent",
            "count",
          ),
          ...sharedMetricColumns.slice(3),
        ];
  if (level === "data_source") {
    columns.splice(leadingColumns.length, 0, metric("Custo de referência", "defaultCost", undefined, "currency4"));
  }
  return dedupeFinancialColumnsById(columns);
}

export function getProjectsManualColumns(): ColumnConfig<FinancialTableRow>[] {
  return [
    {
      id: "name",
      label: "Nome",
      align: "start",
      cellClassName: "text-left align-top",
      render: (_, row) => (
        <span className="whitespace-normal wrap-break-word text-xs font-medium text-default-700">
          {row.entity.label}
        </span>
      ),
    },
    {
      id: "revenue",
      label: "Receita",
      align: "start",
      cellClassName: "text-left align-top",
      sortable: true,
      render: (_, row) => formatCurrency(row.metrics.revenue ?? "0") ?? "—",
    },
    {
      id: "client",
      label: "Cliente",
      align: "start",
      cellClassName: "text-left align-top",
      render: (_, row) => row.client?.label ?? "—",
    },
  ];
}