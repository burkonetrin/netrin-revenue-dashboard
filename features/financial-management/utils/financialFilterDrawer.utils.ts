import { PROFIT_CENTER_FILTER_BY_SALES_REP } from "@/clientesDashboardMockData";
import type { FilterDrawerStatus } from "@/components/clientes-mock-hero/ClientesFilterDrawer";
import type { CostManagementQuery } from "../types/costManagement.types";

export const FINANCIAL_TAG_FILTER_LABELS = [
  "Enterprise",
  "Mid-market",
  "SMB",
  "Onboarding",
  "Inadimplente",
] as const;

export interface FinancialAppliedDrawerFilters {
  checkboxIds: Record<string, boolean>;
  statusFilter: FilterDrawerStatus;
}

export function profitCenterIdsFromCheckboxIds(
  checkboxIds: Record<string, boolean>,
): string[] {
  const ids = PROFIT_CENTER_FILTER_BY_SALES_REP.flatMap((rep) =>
    rep.profitCenters.map((pc) => pc.id),
  );
  return ids.filter((id) => checkboxIds[id]);
}

export function tagIdsFromCheckboxIds(checkboxIds: Record<string, boolean>): string[] {
  return FINANCIAL_TAG_FILTER_LABELS.filter((tag) => checkboxIds[`tag_${tag}`]).map(
    (tag) => `tag_${tag}`,
  );
}

export function hasFinancialDrawerFiltersApplied(query: CostManagementQuery): boolean {
  if (query.profitCenterIds.length > 0 || query.tagIds.length > 0) {
    return true;
  }
  const applied = query.appliedDrawerFilters;
  if (!applied) {
    return false;
  }
  if (applied.statusFilter.ativo || applied.statusFilter.inativo) {
    return true;
  }
  if (applied.productClientScope === "without") {
    return true;
  }
  return Object.values(applied.checkboxIds).some(Boolean);
}

export function draftCheckboxIdsFromQuery(query: CostManagementQuery): Record<string, boolean> {
  const checkboxIds: Record<string, boolean> = {
    ...(query.appliedDrawerFilters?.checkboxIds ?? {}),
  };
  for (const id of query.profitCenterIds) {
    checkboxIds[id] = true;
  }
  for (const tagId of query.tagIds) {
    checkboxIds[tagId] = true;
  }
  return checkboxIds;
}

export function draftStatusFilterFromQuery(query: CostManagementQuery): FilterDrawerStatus {
  return (
    query.appliedDrawerFilters?.statusFilter ?? {
      ativo: false,
      inativo: false,
    }
  );
}

export function competenceKeyFromReferenceMonth(referenceMonth: string): string {
  return referenceMonth.slice(0, 7);
}

export function referenceMonthFromCompetenceKey(competenceKey: string): string {
  return competenceKey.length === 7 ? `${competenceKey}-01` : competenceKey;
}

export function draftCompetenceRangeFromQuery(query: CostManagementQuery): {
  from: string;
  to: string;
} {
  const applied = query.appliedDrawerFilters;
  const toKey =
    applied?.competenceTo ?? competenceKeyFromReferenceMonth(query.referenceMonth);
  const fromKey = applied?.competenceFrom ?? toKey;
  return { from: fromKey, to: toKey };
}