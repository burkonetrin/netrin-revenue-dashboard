"use client";

import {
  ClientConsumptionChipsBelow,
  ClientFaturaChipsBelow,
} from "@/components/clientes-mock-hero/ClientListMetricCells";
import { RowActionsDropdown } from "@/components/clientes-mock-hero/RowActionsDropdown";
import { clientRowActionsMenu } from "@/clientesDashboardMockFormat";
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
  const mockClient = buildFinancialRowMockClient(row);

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
      <ClientConsumptionChipsBelow client={mockClient} />
    </div>
  );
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
  const mockClient = buildFinancialRowMockClient(row);
  const statusKey = resolveClientListInvoiceStatus(
    mockClient.id,
    mockClient.faturaStatus,
  );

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
      <ClientFaturaChipsBelow client={mockClient} statusKey={statusKey} />
    </div>
  );
}

export function FinancialClientActionsCell({ row }: { row: FinancialTableRow }) {
  const mockClient = buildFinancialRowMockClient(row);

  return (
    <div className="flex justify-center" onClick={(event) => event.stopPropagation()}>
      <RowActionsDropdown
        menu={clientRowActionsMenu(mockClient)}
        ariaLabel="Ações do cliente"
      />
    </div>
  );
}
