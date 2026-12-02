"use client";

import { Button } from "@heroui/react";
import { useEffect, useState } from "react";
import { DynamicDrawer } from "@/shared/components/DynamicDrawer";
import {
  CLIENT_HEALTH_FILTER_CHECKBOX_ID,
  type ClientHealthKey,
} from "../../clientesDashboardMockData";
import {
  ClientesFilterDrawerBody,
  healthFiltersFromCheckboxState,
} from "./ClientesFilterDrawerBody";

export interface FilterDrawerStatus {
  ativo: boolean;
  inativo: boolean;
}

interface ClientesFilterDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  statusFilter: FilterDrawerStatus;
  onStatusFilterChange: (next: FilterDrawerStatus) => void;
  healthFilters?: ClientHealthKey[];
  onApply: (result: { healthFilters: ClientHealthKey[] }) => void;
  onClearAll?: () => void;
}

const CLIENT_HEALTH_FILTER_OPTIONS: Array<{ id: string; label: string }> = [
  {
    id: CLIENT_HEALTH_FILTER_CHECKBOX_ID.oportunidade,
    label: "Oportunidade (maior que 100%)",
  },
  {
    id: CLIENT_HEALTH_FILTER_CHECKBOX_ID.sucesso,
    label: "Sucesso (entre 91% a 100%)",
  },
  {
    id: CLIENT_HEALTH_FILTER_CHECKBOX_ID.warning,
    label: "Risco médio (entre 51% a 90%)",
  },
  {
    id: CLIENT_HEALTH_FILTER_CHECKBOX_ID.danger,
    label: "Risco alto (igual ou menor a 50%)",
  },
];

export function ClientesFilterDrawer({
  isOpen,
  onOpenChange,
  statusFilter,
  onStatusFilterChange,
  healthFilters = [],
  onApply,
  onClearAll,
}: ClientesFilterDrawerProps) {
  const [checkboxIds, setCheckboxIds] = useState<Record<string, boolean>>({});
  const [expandedProfitCenterReps, setExpandedProfitCenterReps] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const healthChecks = Object.fromEntries(
      CLIENT_HEALTH_FILTER_OPTIONS.map(({ id }) => [id, false]),
    ) as Record<string, boolean>;
    for (const key of healthFilters) {
      healthChecks[CLIENT_HEALTH_FILTER_CHECKBOX_ID[key]] = true;
    }
    setCheckboxIds((prev) => ({ ...prev, ...healthChecks }));
  }, [isOpen, healthFilters]);

  const clearAll = () => {
    setCheckboxIds({});
    setExpandedProfitCenterReps({});
    onStatusFilterChange({ ativo: false, inativo: false });
    onClearAll?.();
  };

  const toggleCheck = (id: string, checked: boolean) => {
    setCheckboxIds((prev) => ({ ...prev, [id]: checked }));
  };

  const toggleChecks = (updates: Record<string, boolean>) => {
    setCheckboxIds((prev) => ({ ...prev, ...updates }));
  };

  const handleClose = () => onOpenChange(false);

  return (
    <DynamicDrawer
      size="lg"
      title="Filtros"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      classNames={{
        base: "max-w-[504px]",
        header: "font-bold text-gray-950",
        body: "flex-1! mb-0",
        footer: "border-t-0 pb-0!",
      }}
      component={
        <ClientesFilterDrawerBody
          mode="clientes"
          checkboxIds={checkboxIds}
          onToggleCheck={toggleCheck}
          onToggleChecks={toggleChecks}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
          expandedProfitCenterReps={expandedProfitCenterReps}
          onExpandedProfitCenterRepsChange={setExpandedProfitCenterReps}
        />
      }
      footer={
        <div className="flex w-full gap-2.5 flex-wrap">
          <Button
            variant="light"
            onPress={handleClose}
            className="h-10 flex-1 min-w-[120px] border border-gray-300"
          >
            Cancelar
          </Button>
          <Button
            variant="light"
            onPress={clearAll}
            className="h-10 flex-1 min-w-[120px] border border-gray-300"
          >
            Limpar filtros
          </Button>
          <Button
            color="primary"
            className="h-10 flex-1 min-w-[120px]"
            onPress={() => {
              onApply({ healthFilters: healthFiltersFromCheckboxState(checkboxIds) });
              onOpenChange(false);
            }}
          >
            Filtrar
          </Button>
        </div>
      }
    />
  );
}