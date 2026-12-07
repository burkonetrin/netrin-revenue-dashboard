import type {
  CostManagementHierarchyLevel,
  CostManagementLevel,
} from "../types/costManagement.types";
import {
  buildColumnPickerMeta,
  type FinancialColumnPickerMeta,
} from "../components/FinancialTableColumnVisibility";
import {
  financialLevelLabels,
  getFinancialColumns,
  type FinancialCompetenceRange,
} from "../components/financialAnalyticsTable.helpers";

const PANEL_SHORT_LABELS: Record<string, string> = {
  "Consultas bilhetadas": "Bilhetadas",
  "Consultas não bilhetadas": "Não bilhetadas",
  Contratado: "Contratado",
  "Consumo no período": "Consumo no período",
};

function panelColumnLabel(label: string): string {
  return PANEL_SHORT_LABELS[label] ?? label;
}

export function financialTableVisibilityKey(
  level: CostManagementLevel,
  columnId: string,
): string {
  return `${level}:${columnId}`;
}

/** Níveis configuráveis no drawer (somente hierarquia principal). */
export function resolveColumnConfigLevel(
  level: CostManagementLevel,
  isProjectsManualList: boolean,
): CostManagementHierarchyLevel {
  if (isProjectsManualList) return "product";
  if (level === "background_check_model") return "product";
  if (level === "workflow_child_deductible") return "deductible";
  return level as CostManagementHierarchyLevel;
}

export type FinancialTableLevelColumnSection = {
  level: CostManagementHierarchyLevel;
  subtitle: string;
  columns: FinancialColumnPickerMeta[];
};

function columnsForHierarchyLevel(
  level: CostManagementHierarchyLevel,
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
): FinancialColumnPickerMeta[] {
  const rawColumns = getFinancialColumns(level, false, referenceMonth, competenceRange);
  return buildColumnPickerMeta(
    rawColumns.map((column) => ({
      ...column,
      label:
        typeof column.label === "string"
          ? panelColumnLabel(column.label)
          : column.label,
    })),
  );
}

export function buildFinancialTableColumnSections(
  hierarchy: CostManagementHierarchyLevel[],
  referenceMonth: string,
  competenceRange: FinancialCompetenceRange,
): FinancialTableLevelColumnSection[] {
  return hierarchy.map((level) => ({
    level,
    subtitle: financialLevelLabels[level],
    columns: columnsForHierarchyLevel(level, referenceMonth, competenceRange),
  }));
}