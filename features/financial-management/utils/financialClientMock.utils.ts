import {
  CLIENTS,
  consumptionHealthFromPct,
  type InvoiceStatusKey,
  type MockClient,
} from "@/clientesDashboardMockData";
import { ensureClientListInvoiceStatusForMockClient } from "@/features/clients/store/client-list-invoice-status.store";
import type { FinancialTableRow } from "../components/financialAnalyticsTable.helpers";

const GF_CLIENT_FATURA_STATUSES: InvoiceStatusKey[] = ["fatura_fechada", "aberta"];

function hashSeed(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash + value.charCodeAt(index) * (index + 1)) % 997;
  }
  return hash;
}

export function buildFinancialRowMockClient(row: FinancialTableRow): MockClient {
  const context = row.context;
  const id = row.entity.value ?? `gf-${row.entity.label}`;
  const matched =
    CLIENTS.find((client) => client.id === id || client.nome === row.entity.label) ?? null;

  if (matched) {
    return matched;
  }

  const seed = hashSeed(id);
  const cons = Math.min(140, 48 + (seed % 52));
  const usado = context?.consUsed ?? 75_000 + seed * 1_400;
  const lim = context?.consLim ?? Math.max(usado + 500, 110_000 + seed * 900);
  const fat =
    context?.faturado ??
    (Number.isFinite(Number(row.metrics.revenue)) ? Number(row.metrics.revenue) : 280_000 + seed * 12_000);
  const productsFromLabels = context?.productsLabels?.length ?? 0;
  const productCount =
    context?.productsCount ??
    (productsFromLabels > 0 ? productsFromLabels : Math.min(3, 1 + (seed % 3)));
  const faturaStatus =
    context?.faturaStatus ?? GF_CLIENT_FATURA_STATUSES[seed % GF_CLIENT_FATURA_STATUSES.length];

  const syntheticClient: MockClient = {
    id,
    nome: row.entity.label,
    cnpj: context?.cnpj ?? "00.000.000/0001-91",
    inicio: "03/2019",
    ativo: context?.statusActive !== false,
    prod: productCount,
    produtos:
      context?.productsLabels?.length ? context.productsLabels : ["Background Check", "IDV", "Workflow"].slice(0, productCount),
    referencia: context?.reference ?? "set/2025 - out/2025",
    fat,
    cons,
    usado,
    lim,
    s: consumptionHealthFromPct(cons),
    vencimentoNF: "12/11/2025",
    faturaStatus,
    valorPagoParcial: faturaStatus === "pago_parcial" ? Math.round(fat * 0.45) : undefined,
    nfe: [],
  };
  ensureClientListInvoiceStatusForMockClient(syntheticClient, {
    preferBillingActions: true,
  });
  return syntheticClient;
}

export function resolveFinancialRowClientId(row: FinancialTableRow): string {
  return buildFinancialRowMockClient(row).id;
}