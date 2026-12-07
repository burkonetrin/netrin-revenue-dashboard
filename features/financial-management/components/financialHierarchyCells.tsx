"use client";

import { FaturadoWithBadge } from "@/components/clientes-mock-hero/FaturadoCell";
import { FranchisePopover } from "@/components/clientes-mock-hero/FranchisePopover";
import { ClientStatusChip, HealthChip } from "@/components/clientes-mock-hero/MockChips";
import { mockFranchiseTypeShortLabel } from "@/clientesDashboardMockFormat";
import { FinancialMetricInfoTooltip } from "./FinancialMetricInfoTooltip";
import { FinancialMetricMonthlyCompositionIcon } from "./FinancialMetricMonthlyCompositionIcon";
import {
  consumptionHealthFromPct,
  type InvoiceStatusKey,
} from "@/clientesDashboardMockData";
import type { MockFranchise } from "@/clientesDashboardMockData";
import {
  fmt,
  fmtDetail,
  fmtN,
  franchiseBillingModelTooltipContent,
} from "@/clientesDashboardMockFormat";
import { clientHierarchyTableDescriptionClassName } from "@/shared/styles/tableClassNames";
import { TOOLTIP_TITLE_CLASS } from "@/shared/constants/tooltip.constants";
import type { FinancialTableRow } from "./financialAnalyticsTable.helpers";
import type { CostManagementRowContext } from "../types/costManagement.types";

export const hierarchyCellSublineClass = clientHierarchyTableDescriptionClassName;

export function hierarchyEntityShortLabel(label: string) {
  if (label.includes("·")) {
    return label.split("·").at(-1)?.trim() ?? label;
  }
  return label;
}

export function FinancialContractNameCell({ row }: { row: FinancialTableRow }) {
  const context = row.context;
  const title = hierarchyEntityShortLabel(row.entity.label);
  return (
    <>
      <a
        href="#"
        className="text-primary no-underline hover:underline"
        onClick={(event) => event.preventDefault()}
      >
        {title}
      </a>
      {context?.vigencia ? (
        <span className={hierarchyCellSublineClass}>{context.vigencia}</span>
      ) : null}
      {context?.renovacao ? (
        <span className="inline-block text-[11px] bg-zinc-100 px-2 py-0.5 rounded-full text-zinc-600 mt-1">
          Com renovação
        </span>
      ) : null}
    </>
  );
}

export function FinancialContractFaturadoCell({ row }: { row: FinancialTableRow }) {
  const context = row.context;
  if (context?.faturado == null) return <>—</>;
  const statusKey: InvoiceStatusKey = context.faturaStatus ?? "aberta";
  return (
    <FaturadoWithBadge
      amount={context.faturado}
      statusKey={statusKey}
      detailed
      layout="badge-below"
    />
  );
}

export function FinancialHierarchyMoneyCell({ value }: { value?: number | null }) {
  if (value == null) return <>—</>;
  return <span className="whitespace-nowrap">{fmt(value)}</span>;
}

export function FinancialHierarchyStatusCell({ row }: { row: FinancialTableRow }) {
  return <ClientStatusChip ativo={row.context?.statusActive !== false} />;
}

export function FinancialFranchiseNameCell({ row }: { row: FinancialTableRow }) {
  const context = row.context;
  const title = hierarchyEntityShortLabel(row.entity.label);
  return (
    <>
      <a
        href="#"
        className="block text-primary no-underline hover:underline"
        onClick={(event) => event.preventDefault()}
      >
        {title}
      </a>
      {context?.vigencia ? (
        <span className={hierarchyCellSublineClass}>{context.vigencia}</span>
      ) : null}
      {context?.renovacao ? (
        <span className="mt-1 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
          Com renovação
        </span>
      ) : null}
    </>
  );
}

export function FinancialFranchiseTipoCell({ row }: { row: FinancialTableRow }) {
  const isTest = row.context?.franchiseIsTest === true;
  return <span className="whitespace-nowrap">{mockFranchiseTypeShortLabel(isTest)}</span>;
}

export function FinancialFranchiseProfitCenterCell({ context }: { context?: CostManagementRowContext }) {
  return (
    <>
      {context?.profitCenter ?? "—"}
      {context?.excLabel ? (
        <span className={hierarchyCellSublineClass}>{context.excLabel}</span>
      ) : null}
    </>
  );
}

export function FinancialFranchiseProductCell({ context }: { context?: CostManagementRowContext }) {
  return (
    <>
      <span className="block whitespace-nowrap">{context?.product ?? "—"}</span>
      {context?.productSubline ? (
        <span className={hierarchyCellSublineClass}>{context.productSubline}</span>
      ) : null}
    </>
  );
}

export function buildMockFranchiseForFinancialRow(
  row: Pick<FinancialTableRow, "entity" | "context">,
): MockFranchise {
  const context = row.context;
  const id = row.entity.value ?? row.entity.label;
  return {
    id,
    name: hierarchyEntityShortLabel(row.entity.label),
    product: context?.product ?? "Background Check",
    ativo: true,
    faturaStatus: "aberta",
    centro: context?.profitCenter ?? "",
    excLabel: context?.excLabel ?? "",
    vigencia: context?.vigencia ?? "",
    periodo: "Mensal",
    valorLabel: null,
    valor: context?.valor ?? 0,
    mrr: context?.mrr ?? 0,
    consUsed: context?.consUsed ?? 850,
    consLim: context?.consLim ?? 1000,
    consVal: context?.consVal ?? 1200,
    consMes: context?.consMes ?? 120,
    consMesVal: context?.consMesVal ?? 800,
    excQ: context?.excedenteQty ?? 0,
    excVal: context?.excedente ?? 0,
    totalPeriodo: context?.totalPeriodo ?? (context?.valor ?? 0) + (context?.excedente ?? 0),
    total12q: 9_600,
    total12v: 48_000,
    user: "Operador comercial",
    username: "comercial.netrin",
    tipo: context?.franchiseIsTest ? "Teste" : "Produção",
    status: context?.statusActive === false ? "Inativo" : "Ativo",
    renAuto: context?.renovacao ? "Sim" : "Não",
    billingModelName: context?.billingModelName,
    billingFixedPrice: context?.billingFixedPrice,
    billingOveragePerQuery: context?.billingOveragePerQuery,
    backgroundCheckTemplateName: context?.productSubline,
    sources: ["Receita Federal — CNPJ", "Serasa — Score PF"],
  };
}

export function FinancialFranchiseDetailsCell({ row }: { row: FinancialTableRow }) {
  return <FranchisePopover franchise={buildMockFranchiseForFinancialRow(row)} noRenew />;
}

export function FinancialFranchiseConsumptionCell({
  row,
  referenceMonth,
}: {
  row: FinancialTableRow;
  referenceMonth?: string;
}) {
  const usado = row.context?.consUsed;
  const lim = row.context?.consLim;
  if (usado == null || lim == null || lim <= 0) return <>—</>;
  const cons = Math.min(999, Math.round((usado / lim) * 100));
  const health = consumptionHealthFromPct(cons);

  return (
    <div>
      <div className="flex items-center gap-2 flex-nowrap">
        <span className="text-xs text-default-700">{cons}%</span>
        <HealthChip health={health} />
      </div>
      <div className="inline-flex max-w-full flex-nowrap items-center gap-1.5">
        <span className={`${clientHierarchyTableDescriptionClassName} tabular-nums`}>
          {usado.toLocaleString("pt-BR")} de {lim.toLocaleString("pt-BR")} consultas
        </span>
        <FinancialMetricMonthlyCompositionIcon
          value={usado}
          referenceMonth={referenceMonth}
          entityLabel={row.entity.label}
          metricKey="franchisePeriodConsumption"
          kind="count"
          valueUnit="consultas"
        />
      </div>
    </div>
  );
}

export function FinancialFranchiseValorCell({ row }: { row: FinancialTableRow }) {
  const context = row.context;
  if (context?.valor == null) return <>—</>;
  const franchise = buildMockFranchiseForFinancialRow(row);
  const billingTooltip = franchiseBillingModelTooltipContent(franchise);
  return (
    <>
      <div className="inline-flex items-center gap-1.5 flex-nowrap max-w-full">
        <span>{fmtDetail(context.valor)}</span>
        <FinancialMetricInfoTooltip
          content={
            <div className="space-y-1">
              <p className={`${TOOLTIP_TITLE_CLASS} m-0`}>{billingTooltip.line1}</p>
              <p className="m-0">{billingTooltip.line2}</p>
            </div>
          }
        />
      </div>
      {context.consLim != null ? (
        <span className={hierarchyCellSublineClass}>
          {fmtN(context.consLim)} consultas
        </span>
      ) : null}
    </>
  );
}

export function FinancialFranchiseConsultasCell({ context }: { context?: CostManagementRowContext }) {
  if (context?.consVal == null) return <>—</>;
  return (
    <>
      <div className="inline-flex items-center gap-1.5 flex-nowrap">
        <span>{fmtDetail(context.consVal)}</span>
        <FinancialMetricInfoTooltip
          content={
            <span>
              <span className={TOOLTIP_TITLE_CLASS}>Consumo neste mês</span>
              <br />
              {context.consMes ?? 0} consultas — {fmt(context.consMesVal ?? 0)}
            </span>
          }
        />
      </div>
      {context.consUsed != null && context.consLim != null ? (
        <span className={hierarchyCellSublineClass}>
          {context.consUsed} de {fmtN(context.consLim)}
        </span>
      ) : null}
    </>
  );
}

export function FinancialFranchiseExcedenteCell({ context }: { context?: CostManagementRowContext }) {
  return (
    <>
      <div>{context?.excedente != null ? fmtDetail(context.excedente) : "—"}</div>
      {context?.excedenteQty != null ? (
        <span className={hierarchyCellSublineClass}>
          {fmtN(context.excedenteQty)} consultas
        </span>
      ) : null}
    </>
  );
}

export function FinancialHierarchyTextCell({ value }: { value?: string }) {
  return <span className="whitespace-nowrap">{value?.trim() ? value : "—"}</span>;
}