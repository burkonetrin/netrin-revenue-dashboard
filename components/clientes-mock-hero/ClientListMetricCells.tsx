"use client";

import {
  getClientFranchiseConsumptions,
  type InvoiceStatusKey,
  type MockClient,
  type MockClientFranchiseConsumo,
} from "../../clientesDashboardMockData";
import { fmtDetail, getClientListInvoiceRows, type ClientListInvoiceExtraRow } from "../../clientesDashboardMockFormat";
import { ClientListOverflowChip } from "./ClientListOverflowChip";
import { FaturadoWithBadge, InvoiceStatusChipsRow } from "./FaturadoCell";
import { HealthChip, InvoiceStatusChip } from "./MockChips";
import { clientHierarchyTableDescriptionClassName } from "@/shared/styles/tableClassNames";

const franchiseTooltipLabelClass = "m-0 text-xs font-medium text-zinc-800";

function consumoTotalLine(usado: number, lim: number) {
  return (
    <p className="m-0 mt-0.5 text-xs tabular-nums text-zinc-700">
      {usado.toLocaleString("pt-BR")} de {lim.toLocaleString("pt-BR")}
    </p>
  );
}

function consumoLine(
  usado: number,
  lim: number,
  cons: number,
  health?: MockClient["s"],
) {
  return (
    <div className="mt-0.5 flex flex-nowrap items-center gap-2 text-xs text-zinc-700">
      <span className="whitespace-nowrap tabular-nums">
        {usado.toLocaleString("pt-BR")} de {lim.toLocaleString("pt-BR")}
      </span>
      <span>{cons}%</span>
      {health != null ? <HealthChip health={health} /> : null}
    </div>
  );
}

function franchiseConsumoTooltipHeading(franchise: MockClientFranchiseConsumo) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className={`${franchiseTooltipLabelClass} shrink-0`}>{franchise.name}</p>
      {franchise.product ? (
        <>
          <span className="h-3 w-px shrink-0 bg-zinc-200" aria-hidden />
          <span className="text-xs text-zinc-500">{franchise.product}</span>
        </>
      ) : null}
    </div>
  );
}

function ClientFranchiseConsumptionTooltip({
  franchises,
}: {
  franchises: MockClientFranchiseConsumo[];
}) {
  const totalUsado = franchises.reduce((sum, franchise) => sum + franchise.usado, 0);
  const totalLim = franchises.reduce((sum, franchise) => sum + franchise.lim, 0);

  return (
    <div>
      <p className={franchiseTooltipLabelClass}>Total de consumo</p>
      {consumoTotalLine(totalUsado, totalLim)}
      <div className="my-3 border-t border-zinc-200" role="separator" />
      <div className="flex flex-col gap-3">
        {franchises.map((franchise) => (
          <div key={`${franchise.name}-${franchise.product ?? ""}`}>
            {franchiseConsumoTooltipHeading(franchise)}
            {consumoLine(franchise.usado, franchise.lim, franchise.cons, franchise.health)}
          </div>
        ))}
      </div>
    </div>
  );
}

function faturadoTooltipAmountLine(amount: number) {
  return <p className="m-0 mt-0.5 text-xs text-zinc-700">{fmtDetail(amount)}</p>;
}

function faturadoTooltipLine(amount: number, statusKey: InvoiceStatusKey) {
  return (
    <div className="flex items-center gap-2 flex-nowrap mt-0.5 text-xs text-zinc-700">
      <span>{fmtDetail(amount)}</span>
      <InvoiceStatusChip statusKey={statusKey} />
    </div>
  );
}

function ClientFranchiseFaturaTooltip({
  totalAmount,
  totalStatusKey,
  rows,
}: {
  totalAmount: number;
  totalStatusKey: InvoiceStatusKey;
  rows: ClientListInvoiceExtraRow[];
}) {
  return (
    <div>
      <p className={franchiseTooltipLabelClass}>Total faturado</p>
      {faturadoTooltipAmountLine(totalAmount)}
      <div className="my-3 border-t border-zinc-200" role="separator" />
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.name}>
            <p className={franchiseTooltipLabelClass}>{row.name}</p>
            {faturadoTooltipLine(row.amount, row.statusKey ?? totalStatusKey)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClientConsumptionCell({ client }: { client: MockClient }) {
  const franchises = getClientFranchiseConsumptions(client);
  const primary = franchises[0];
  const extraCount = franchises.length - 1;
  const tooltip = <ClientFranchiseConsumptionTooltip franchises={franchises} />;

  return (
    <div className="flex items-start gap-1.5 flex-nowrap">
      <div>
        <div className="flex items-center gap-2 flex-nowrap">
          <span>{primary.cons}%</span>
          <HealthChip health={primary.health} />
        </div>
        <div className={clientHierarchyTableDescriptionClassName}>
          {primary.usado.toLocaleString("pt-BR")} de {primary.lim.toLocaleString("pt-BR")}
        </div>
      </div>
      {extraCount > 0 ? (
        <ClientListOverflowChip
          count={extraCount}
          ariaLabel={`Mais ${extraCount} franquias`}
          content={tooltip}
        />
      ) : null}
    </div>
  );
}

/** Chips de % consumo (sem o valor principal da coluna) — painel comercial e GF. */
export function ClientConsumptionChipsBelow({
  client,
  includeConsultasInRange = false,
}: {
  client: MockClient;
  includeConsultasInRange?: boolean;
}) {
  const franchises = getClientFranchiseConsumptions(client);
  const primary = franchises[0];
  const extraCount = franchises.length - 1;
  const tooltip = <ClientFranchiseConsumptionTooltip franchises={franchises} />;

  return (
    <div className="mt-0.5 flex items-start gap-1.5 flex-nowrap">
      <div>
        <div className="flex items-center gap-2 flex-nowrap">
          <span className="text-xs text-default-700">{primary.cons}%</span>
          <HealthChip health={primary.health} />
        </div>
        <ConsumptionRangeLine
          usado={primary.usado}
          lim={primary.lim}
          includeConsultas={includeConsultasInRange}
        />
      </div>
      {extraCount > 0 ? (
        <ClientListOverflowChip
          count={extraCount}
          ariaLabel={`Mais ${extraCount} franquias`}
          content={tooltip}
        />
      ) : null}
    </div>
  );
}

function ConsumptionRangeLine({
  usado,
  lim,
  includeConsultas = false,
}: {
  usado: number;
  lim: number;
  includeConsultas?: boolean;
}) {
  return (
    <div className={`${clientHierarchyTableDescriptionClassName} tabular-nums`}>
      {usado.toLocaleString("pt-BR")} de {lim.toLocaleString("pt-BR")}
      {includeConsultas ? " consultas" : ""}
    </div>
  );
}

export function ClientFaturaCell({
  client,
  statusKey,
}: {
  client: MockClient;
  statusKey: InvoiceStatusKey;
}) {
  const invoiceRows = getClientListInvoiceRows(client);
  const extraCount = invoiceRows.length - 1;
  const overflowChip =
    extraCount > 0 ? (
      <ClientListOverflowChip
        count={extraCount}
        ariaLabel={`Mais ${extraCount} notas`}
        content={
          <ClientFranchiseFaturaTooltip
            totalAmount={client.fat}
            totalStatusKey={statusKey}
            rows={invoiceRows}
          />
        }
      />
    ) : null;

  return (
    <FaturadoWithBadge
      amount={client.fat}
      statusKey={statusKey}
      valorPagoParcial={client.valorPagoParcial}
      valorPagoExcedente={client.pagamentoExcedente?.valor}
      excedenteDestino={client.pagamentoExcedente?.destino}
      parcelasAtrasadas={client.parcelasAtrasadas}
      trailingAfterStatus={overflowChip}
    />
  );
}

/** Status de fatura (chips) sem repetir o valor — abaixo da receita na GF. */
export function ClientFaturaChipsBelow({
  client,
  statusKey,
}: {
  client: MockClient;
  statusKey: InvoiceStatusKey;
}) {
  const invoiceRows = getClientListInvoiceRows(client);
  const extraCount = invoiceRows.length - 1;
  const overflowChip =
    extraCount > 0 ? (
      <ClientListOverflowChip
        count={extraCount}
        ariaLabel={`Mais ${extraCount} notas`}
        content={
          <ClientFranchiseFaturaTooltip
            totalAmount={client.fat}
            totalStatusKey={statusKey}
            rows={invoiceRows}
          />
        }
      />
    ) : null;

  return (
    <div className="mt-1">
      <InvoiceStatusChipsRow
        statusKey={statusKey}
        faturadoAmount={client.fat}
        valorPagoParcial={client.valorPagoParcial}
        valorPagoExcedente={client.pagamentoExcedente?.valor}
        excedenteDestino={client.pagamentoExcedente?.destino}
        parcelasAtrasadas={client.parcelasAtrasadas}
        trailingAfterStatus={overflowChip}
      />
    </div>
  );
}