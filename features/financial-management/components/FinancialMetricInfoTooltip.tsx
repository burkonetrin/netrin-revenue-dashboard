"use client";

import { MockInfoTooltip } from "@/components/clientes-mock-hero/MockInfoTooltip";
import type { ReactNode } from "react";
import { FINANCIAL_METRIC_INFO_TOOLTIP } from "../constants/financialMetricInfoTooltip";

export function FinancialMetricInfoTooltip({
  content,
  ariaLabel,
}: {
  content: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <MockInfoTooltip
      content={content}
      ariaLabel={ariaLabel}
      {...FINANCIAL_METRIC_INFO_TOOLTIP}
    />
  );
}