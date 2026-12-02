"use client";

import { Button } from "@heroui/react";
import { DynamicDrawer } from "@/shared/components/DynamicDrawer";
import { ClientesFilterDrawerBody } from "@/components/clientes-mock-hero/ClientesFilterDrawerBody";
import type { FilterDrawerStatus } from "@/components/clientes-mock-hero/ClientesFilterDrawer";
import { Funnel, X } from "lucide-react";
import { useState } from "react";
import type { CostManagementQuery } from "../types/costManagement.types";
import {
  draftCheckboxIdsFromQuery,
  draftCompetenceRangeFromQuery,
  draftStatusFilterFromQuery,
  hasFinancialDrawerFiltersApplied,
  profitCenterIdsFromCheckboxIds,
  referenceMonthFromCompetenceKey,
  tagIdsFromCheckboxIds,
} from "../utils/financialFilterDrawer.utils";

export interface FinancialFilterOption {
  id: string;
  label: string;
}

export function formatCompetence(referenceMonth: string) {
  const [year, month] = referenceMonth.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(date);
  return `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} / ${year}`;
}

export function buildCompetenceOptions(now = new Date(), count = 24) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - index - 1, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
    return { value, label: formatCompetence(value) };
  });
}

interface FinancialFiltersProps {
  value: CostManagementQuery;
  onChange: (patch: Partial<CostManagementQuery>) => void;
  onClear: () => void;
  className?: string;
}

export function FinancialFilters({ value, onChange, onClear, className }: FinancialFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftCheckboxIds, setDraftCheckboxIds] = useState<Record<string, boolean>>({});
  const [draftStatusFilter, setDraftStatusFilter] = useState<FilterDrawerStatus>({
    ativo: false,
    inativo: false,
  });
  const [draftCompetenceFrom, setDraftCompetenceFrom] = useState("2025-09");
  const [draftCompetenceTo, setDraftCompetenceTo] = useState("2025-09");
  const [draftRenewalHorizonMonths, setDraftRenewalHorizonMonths] = useState("3");
  const [draftProductClientScope, setDraftProductClientScope] = useState<"with" | "without">("with");
  const [expandedProfitCenterReps, setExpandedProfitCenterReps] = useState<
    Record<string, boolean>
  >({});

  const hasActiveFilters = hasFinancialDrawerFiltersApplied(value);

  const openFilters = () => {
    const range = draftCompetenceRangeFromQuery(value);
    setDraftCheckboxIds(draftCheckboxIdsFromQuery(value));
    setDraftStatusFilter(draftStatusFilterFromQuery(value));
    setDraftCompetenceFrom(range.from);
    setDraftCompetenceTo(range.to);
    setDraftRenewalHorizonMonths(value.appliedDrawerFilters?.renewalHorizonMonths ?? "3");
    setDraftProductClientScope(value.appliedDrawerFilters?.productClientScope ?? "with");
    setIsOpen(true);
  };

  const applyFilters = () => {
    onChange({
      referenceMonth: referenceMonthFromCompetenceKey(draftCompetenceTo),
      profitCenterIds: profitCenterIdsFromCheckboxIds(draftCheckboxIds),
      tagIds: tagIdsFromCheckboxIds(draftCheckboxIds),
      appliedDrawerFilters: {
        checkboxIds: { ...draftCheckboxIds },
        statusFilter: { ...draftStatusFilter },
        competenceFrom: draftCompetenceFrom,
        competenceTo: draftCompetenceTo,
        renewalHorizonMonths: draftRenewalHorizonMonths || "3",
        productClientScope: draftProductClientScope,
      },
    });
    setIsOpen(false);
  };

  const clearFilters = () => {
    setDraftCheckboxIds({});
    setDraftStatusFilter({ ativo: false, inativo: false });
    setDraftRenewalHorizonMonths("3");
    setDraftProductClientScope("with");
    setExpandedProfitCenterReps({});
    onClear();
    setIsOpen(false);
  };

  const toggleCheck = (id: string, checked: boolean) => {
    setDraftCheckboxIds((prev) => ({ ...prev, [id]: checked }));
  };

  const toggleChecks = (updates: Record<string, boolean>) => {
    setDraftCheckboxIds((prev) => ({ ...prev, ...updates }));
  };

  return (
    <section aria-label="Filtros financeiros" className={className ?? "inline-flex w-max shrink-0"}>
      <div
        className={`flex items-center rounded-lg ${
          hasActiveFilters ? "bg-primary-600" : "bg-transparent"
        }`}
      >
        <Button
          type="button"
          radius="sm"
          variant={hasActiveFilters ? "solid" : "bordered"}
          color={hasActiveFilters ? "primary" : "default"}
          className={hasActiveFilters ? "text-white" : "h-10 text-sm"}
          startContent={<Funnel size={18} className={hasActiveFilters ? "text-white" : "text-gray-400"} />}
          onPress={openFilters}
        >
          {hasActiveFilters ? "Filtros ativos" : "Filtros"}
        </Button>
        {hasActiveFilters ? (
          <>
            <span className="h-6 w-px bg-white/70" aria-hidden />
            <Button
              isIconOnly
              size="sm"
              color="primary"
              aria-label="Limpar filtros"
              className="min-w-0 text-white"
              onPress={clearFilters}
            >
              <X size={20} />
            </Button>
          </>
        ) : null}
      </div>

      <DynamicDrawer
        title="Filtros"
        size="lg"
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) setIsOpen(false);
        }}
        dataTestId="financial-filters-drawer"
        classNames={{
          base: "max-w-[504px] h-full",
          header: "font-bold text-gray-950 px-6 py-4",
          body: "flex-1! mb-0 overflow-y-auto px-6 pt-4 pb-8",
          footer: "border-t-0 pb-0! mt-auto !w-full px-6 pb-4 pt-0",
        }}
        component={
          <ClientesFilterDrawerBody
            mode="financial"
            checkboxIds={draftCheckboxIds}
            onToggleCheck={toggleCheck}
            onToggleChecks={toggleChecks}
            statusFilter={draftStatusFilter}
            onStatusFilterChange={setDraftStatusFilter}
            expandedProfitCenterReps={expandedProfitCenterReps}
            onExpandedProfitCenterRepsChange={setExpandedProfitCenterReps}
            competenceFrom={draftCompetenceFrom}
            competenceTo={draftCompetenceTo}
            onCompetenceFromChange={setDraftCompetenceFrom}
            onCompetenceToChange={setDraftCompetenceTo}
            renewalHorizonMonths={draftRenewalHorizonMonths}
            onRenewalHorizonMonthsChange={setDraftRenewalHorizonMonths}
            productClientScope={draftProductClientScope}
            onProductClientScopeChange={setDraftProductClientScope}
          />
        }
        footer={
          <div className="flex w-full gap-2.5 flex-wrap">
            <Button
              variant="light"
              onPress={() => setIsOpen(false)}
              className="h-10 flex-1 min-w-[120px] border border-gray-300"
            >
              Cancelar
            </Button>
            <Button
              variant="light"
              onPress={clearFilters}
              className="h-10 flex-1 min-w-[120px] border border-gray-300"
            >
              Limpar filtros
            </Button>
            <Button color="primary" className="h-10 flex-1 min-w-[120px]" onPress={applyFilters}>
              Filtrar
            </Button>
          </div>
        }
      />
    </section>
  );
}