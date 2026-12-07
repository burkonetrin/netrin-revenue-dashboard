import type {
  CostManagementHierarchyLevel,
  CostManagementRowContext,
} from "../types/costManagement.types";

type EntityRef = { value: string; label: string };

function kpiBundle(seed: number, scale = 1) {
  return {
    media: Math.round((380_000 + seed * 45_000) * scale),
    total12: Math.round((4_200_000 + seed * 520_000) * scale),
    mrr: Math.round((92_000 + seed * 8_500) * scale),
    excedente: Math.round((14_000 + seed * 2_800) * scale),
    total12FranchiseBreakdown: [
      {
        name: "Franquia de BGC",
        value: Math.round((2_100_000 + seed * 180_000) * scale),
        consultas: Math.round(850_000 + seed * 42_000),
      },
      {
        name: "Franquia de IDV",
        value: Math.round((2_100_000 + seed * 200_000) * scale),
        consultas: Math.round(820_000 + seed * 38_000),
      },
    ],
  };
}

export function buildFinancialRowContext(
  hierarchyLevel: CostManagementHierarchyLevel,
  entity: EntityRef,
  index: number,
): CostManagementRowContext {
  const seed = index + 1;
  const ltv = Math.round(950_000 + seed * 187_000);
  const reference = `set/2025 - ${["out", "nov", "dez"][index % 3]}/2025`;
  const base: CostManagementRowContext = { ltv, reference };
  const kpis = kpiBundle(seed);

  switch (hierarchyLevel) {
    case "client": {
      const consUsed = 88_000 + seed * 12_500;
      const consLim = 130_000 + seed * 9_000;
      return {
        ...base,
        ...kpis,
        statusActive: index % 4 !== 3,
        cnpj: `${String(10 + seed).padStart(2, "0")}.${String(100 + seed).padStart(3, "0")}.${String(200 + seed).padStart(3, "0")}/0001-${String(10 + seed).padStart(2, "0")}`,
        productsCount: (seed % 4) + 1,
        productsLabels: ["Background Check", "IDV", "Workflow", "API"].slice(0, (seed % 4) + 1),
        consUsed,
        consLim,
        faturado: 310_000 + seed * 41_000,
        faturaStatus: seed % 2 === 0 ? "aberta" : "fatura_fechada",
        discountValue: 55_000 + seed * 5_000,
        discountSaldoRemanescente: 14_500 + seed * 200,
        discountBreakdown: [
          { kind: "Franquia", name: "Franquia de IDV", value: 35_000 + seed * 1_500 },
          { kind: "Contrato", name: entity.label.split(" ")[0] ?? "CONTRATO 01", value: 25_000 + seed * 1_200 },
        ],
      };
    }
    case "contract": {
      const consUsed = 62_000 + seed * 8_500;
      const consLim = 95_000 + seed * 6_200;
      return {
        ...base,
        ...kpis,
        statusActive: index % 5 !== 4,
        consUsed,
        consLim,
        productsCount: (seed % 3) + 1,
        productsLabels: ["Background Check", "IDV", "Workflow", "Consulta composta"].slice(
          0,
          (seed % 3) + 1,
        ),
        vigencia: `01/01/202${3 + (seed % 2)} — 31/12/202${4 + (seed % 2)}`,
        renovacao: seed % 2 === 0,
        imposto: seed % 2 === 0 ? "Líquido" : "Bruto",
        minimo: seed % 3 === 0 ? null : 15_000 + seed * 2_000,
        faturado: 45_000 + seed * 12_000,
        faturaStatus:
          seed % 5 === 0
            ? "aberta"
            : seed % 4 === 0
              ? "enviada_faturar"
              : seed % 3 === 0
                ? "pago_total"
                : "fatura_fechada",
        franchisesExpandable: true,
      };
    }
    case "product":
      return {
        ...base,
        ...kpiBundle(seed, 0.35),
      };
    case "deductible":
      return {
        ...base,
        statusActive: index % 4 !== 3,
        renovacao: seed % 3 === 0,
        franchiseIsTest: seed % 4 === 0,
        media: Math.round(28_000 + seed * 3_200),
        total12: Math.round(310_000 + seed * 38_000),
        mrr: 6_200 + seed * 420,
        excedente: 1_200 + seed * 180,
        vigencia: `01/01/202${4 + (seed % 2)} — 31/12/202${4 + (seed % 2)}`,
        profitCenter: `NL108010${String(seed).padStart(2, "0")}`,
        excLabel: `Excedente NL108099${String(seed).padStart(2, "0")}`,
        product: ["Background Check", "IDV", "Workflow"][seed % 3],
        productSubline:
          seed % 3 === 0 ? "PF — cadastro completo" : undefined,
        valor: 8_500 + seed * 1_200,
        billingModelName: seed % 2 === 0 ? "Preço fixo" : "Faixa de preço",
        billingFixedPrice: 8_500 + seed * 1_200,
        billingOveragePerQuery: 2.5 + seed * 0.15,
        excedenteQty: 400 + seed * 35,
        consVal: 3_200 + seed * 280,
        consUsed: 720 + seed * 18,
        consLim: 1_000 + seed * 50,
        consMes: 95 + seed * 8,
        consMesVal: 1_100 + seed * 90,
        totalPeriodo: 9_500 + seed * 1_400,
      };
    default:
      return base;
  }
}