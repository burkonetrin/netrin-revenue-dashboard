"use client";

import {
  ClientConsumptionChipsBelow,
  ClientFaturaChipsBelow,
} from "@/components/clientes-mock-hero/ClientListMetricCells";
import { ClientRowActionsWithModals } from "@/components/clientes-mock-hero/ClientRowActionsWithModals";
import { resolveClientListInvoiceStatus } from "@/features/clients/utils/client-list-invoice-display.utils";
import { buildFinancialRowMockClient } from "../utils/financialClientMock.utils";
import { MetricValue, type FinancialTableRow } from "./financialAnalyticsTable.helpers";

export function FinancialClientBillableCell({
  row,
  showVariations,
  referenceMonth,
}: {
  row: FinancialTableRow;
  showVariations: boolean;
  referenceMonth: string;
}) {
  return (
    <div>
      <MetricValue
        value={row.metrics.billableConsultations}
        variation={row.metrics.billableConsultationsVariationPercent}
        showVariation={showVariations}
        kind="count"
        referenceMonth={referenceMonth}
        entityLabel={row.entity.label}
        primaryCompositionMetricKey="billableConsultations"
        workflowSplit={row.workflowSplit}
        workflowMetricKey="billableConsultations"
      />
    </div>
  );
}

export function FinancialClientConsumptionCell({ row }: { row: FinancialTableRow }) {
  const mockClient = buildFinancialRowMockClient(row);
  return <ClientConsumptionChipsBelow client={mockClient} includeConsultasInRange />;
}

export function FinancialClientRevenueCell({
  row,
  showVariations,
  referenceMonth,
}: {
  row: FinancialTableRow;
  showVariations: boolean;
  referenceMonth: string;
}) {
  return (
    <div>
      <MetricValue
        value={row.metrics.revenue}
        variation={row.metrics.revenueVariationPercent}
        showVariation={showVariations}
        kind="currency"
        secondaryValue={row.metrics.unitRevenue}
        secondaryKind="currency"
        manualInvoiceRevenue={row.metrics.manualInvoiceRevenue}
        manualInvoiceTooltipLabel={`Informações sobre faturas manuais incluídas na receita de ${row.entity.label}`}
        referenceMonth={referenceMonth}
        entityLabel={row.entity.label}
        workflowSplit={row.workflowSplit}
        workflowMetricKey="revenue"
      />
    </div>
  );
}

export function FinancialClientInvoiceStatusCell({ row }: { row: FinancialTableRow }) {
  const mockClient = buildFinancialRowMockClient(row);
  const statusKey = resolveClientListInvoiceStatus(
    mockClient.id,
    mockClient.faturaStatus,
  );

  return <ClientFaturaChipsBelow client={mockClient} statusKey={statusKey} />;
}

const FINANCIAL_CLIENT_ROW_ACTIONS_OMIT = ["Ver pagamento excedente"] as const;

export function FinancialClientActionsCell({ row }: { row: FinancialTableRow }) {
  const mockClient = buildFinancialRowMockClient(row);

  return (
    <ClientRowActionsWithModals
      client={mockClient}
      menuOptions={{
        omitActionLabels: [...FINANCIAL_CLIENT_ROW_ACTIONS_OMIT],
        alwaysShowBillingActions: true,
      }}
    />
  );
}
