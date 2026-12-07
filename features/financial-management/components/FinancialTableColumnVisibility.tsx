import type { ColumnConfig } from "@/shared/components/DynamicTable/types";
import type { FinancialTableRow } from "./financialAnalyticsTable.helpers";

export const FINANCIAL_NAME_COLUMN_ID = "name";
export const FINANCIAL_ACTIONS_COLUMN_ID = "actions";

export type FinancialColumnPickerMeta = {
  id: string;
  label: string;
};

export function buildColumnPickerMeta(
  columns: ColumnConfig<FinancialTableRow>[],
): FinancialColumnPickerMeta[] {
  return columns
    .filter((column) => String(column.id) !== FINANCIAL_NAME_COLUMN_ID)
    .map((column) => ({
      id: String(column.id),
      label: typeof column.label === "string" ? column.label : String(column.id),
    }));
}