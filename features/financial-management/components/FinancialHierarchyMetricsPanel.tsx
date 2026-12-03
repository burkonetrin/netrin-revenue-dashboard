"use client";

import { FranchiseProductNumbersMetricsExpand } from "@/components/clientes-mock-hero/FranchiseProductNumbersMetricsExpand";
import {
  FRANCHISE_PRODUCT_LABEL_TO_CODE,
  PRODUCT_NUMBERS_ROWS,
  productNumbersRowForFranchise,
  type ProductNumbersRow,
} from "@/clientesDashboardMockData";
import { parseCompetenceMonthYear } from "@/clientesDashboardMockFormat";
import { Radio, RadioGroup } from "@heroui/react";
import { useEffect, useMemo, useState } from "react";
import { formatCompetence } from "./FinancialFilters";
import type { CostManagementLevel, CostManagementRow } from "../types/costManagement.types";
import { buildMockFranchiseForFinancialRow } from "./financialHierarchyCells";
import { FinancialMetricsViewportFrame } from "./FinancialMetricsViewportFrame";

const METRICS_PANEL_LEVELS = new Set<CostManagementLevel>([
  "client",
  "contract",
  "product",
  "background_check_model",
  "deductible",
]);

const GF_FINANCIAL_PRODUCT_LABEL_TO_CODE: Record<string, string> = {
  ...FRANCHISE_PRODUCT_LABEL_TO_CODE,
  IDV: "IDV",
  Workflow: "WKF",
  Projetos: "BDV",
  "Consulta composta": "PLD",
  "Monitoramento contínuo": "MON",
  "API — produção": "API",
};

const GF_METRICS_CHART_HEIGHT = 168;

const METRICS_RADIO_LABEL_CLASS =
  "text-xs font-medium text-default-700 !text-xs leading-5";

function productNumbersRowForProductLabel(label: string): ProductNumbersRow | null {
  const mappedCode = GF_FINANCIAL_PRODUCT_LABEL_TO_CODE[label];
  if (mappedCode) {
    return PRODUCT_NUMBERS_ROWS.find((row) => row.productCode === mappedCode) ?? null;
  }
  const upper = label.toUpperCase();
  return (
    PRODUCT_NUMBERS_ROWS.find((row) => upper.includes(row.productCode)) ??
    PRODUCT_NUMBERS_ROWS[0] ??
    null
  );
}

function resolveProductLabelOptions(
  row: CostManagementRow,
  parentLevel: CostManagementLevel,
): string[] {
  if (parentLevel === "product") {
    return [row.entity.label];
  }
  if (parentLevel === "client" || parentLevel === "contract") {
    const labels = row.context?.productsLabels?.filter(Boolean);
    if (labels && labels.length > 0) return labels;
    if (row.context?.product) return [row.context.product];
  }
  if (parentLevel === "deductible") {
    const franchise = buildMockFranchiseForFinancialRow(row);
    if (franchise.product) return [franchise.product];
  }
  return ["Background Check"];
}

function resolveProductNumbersRow(
  row: CostManagementRow,
  parentLevel: CostManagementLevel,
  productLabel: string,
): ProductNumbersRow | null {
  if (parentLevel === "deductible") {
    const franchise = buildMockFranchiseForFinancialRow(row);
    const fromFranchise = productNumbersRowForFranchise(franchise);
    if (fromFranchise && franchise.product === productLabel) return fromFranchise;
    return productNumbersRowForProductLabel(productLabel);
  }
  return productNumbersRowForProductLabel(productLabel);
}

export function FinancialHierarchyMetricsPanel({
  row,
  parentLevel,
  referenceMonth,
}: {
  row: CostManagementRow;
  parentLevel: CostManagementLevel;
  referenceMonth: string;
}) {
  const metricsEnabled = METRICS_PANEL_LEVELS.has(parentLevel);

  const productOptions = useMemo(
    () =>
      metricsEnabled ? resolveProductLabelOptions(row, parentLevel) : [],
    [metricsEnabled, parentLevel, row],
  );

  const rowKey = row.entity.value ?? row.entity.label;
  const [selectedProductLabel, setSelectedProductLabel] = useState(productOptions[0] ?? "");

  useEffect(() => {
    setSelectedProductLabel(productOptions[0] ?? "");
  }, [rowKey, productOptions]);

  const numbersRow = useMemo(() => {
    if (!metricsEnabled || !selectedProductLabel) return null;
    return resolveProductNumbersRow(row, parentLevel, selectedProductLabel);
  }, [metricsEnabled, parentLevel, row, selectedProductLabel]);

  if (!metricsEnabled || !numbersRow) return null;

  const competenceLabel = formatCompetence(referenceMonth);
  const { year, month } = parseCompetenceMonthYear(competenceLabel);

  const showProductRadioSelector =
    (parentLevel === "client" || parentLevel === "contract") && productOptions.length > 1;

  const productSelector = showProductRadioSelector ? (
      <RadioGroup
        aria-label="Produto das métricas"
        orientation="horizontal"
        value={selectedProductLabel}
        onValueChange={setSelectedProductLabel}
        classNames={{
          base: "min-w-0 max-w-full",
          wrapper: "flex flex-row flex-wrap gap-x-3 gap-y-1.5",
        }}
      >
        {productOptions.map((label) => (
          <Radio
            key={label}
            value={label}
            classNames={{
              base: "m-0 max-w-full",
              label: METRICS_RADIO_LABEL_CLASS,
              wrapper: "gap-2",
            }}
          >
            {label}
          </Radio>
        ))}
      </RadioGroup>
  ) : null;

  return (
    <FinancialMetricsViewportFrame className="border-t border-zinc-100 pt-3">
      <FranchiseProductNumbersMetricsExpand
        row={numbersRow}
        year={year}
        month={month}
        chartHeight={GF_METRICS_CHART_HEIGHT}
        className="mt-3 flex w-full min-w-0 flex-col gap-3"
        headerContent={productSelector ? <div className="mb-1.5">{productSelector}</div> : null}
      />
    </FinancialMetricsViewportFrame>
  );
}