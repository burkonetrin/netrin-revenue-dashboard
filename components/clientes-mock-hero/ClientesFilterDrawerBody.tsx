"use client";

import { FieldCheckbox, FieldInput, FieldSelect } from "@/design-system/ui";
import { defaultCheckboxClassNames } from "@/shared/styles/inputClassNames";
import { Radio, RadioGroup } from "@heroui/react";
import { useMemo, useState } from "react";
import {
  CLIENT_HEALTH_FILTER_CHECKBOX_ID,
  INVOICE_STATUS_FILTER_OPTIONS,
  MOCK_COMPETENCE_MONTHS,
  type ClientHealthKey,
} from "../../clientesDashboardMockData";
import type { FilterDrawerStatus } from "./ClientesFilterDrawer";
import { ProfitCenterFilterSection } from "./ProfitCenterFilterSection";

export type ClientesFilterDrawerMode = "clientes" | "financial";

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

const COMPARISON_OPERATORS = [
  { key: "maior", label: "Maior que" },
  { key: "menor", label: "Menor que" },
  { key: "igual", label: "Igual a" },
];

const PRODUCT_FILTER_ITEMS = [
  "Background Check",
  "IDV",
  "Monitoramento",
  "Workflow",
  "API",
].map((name) => ({ id: `prod_${name}`, label: name }));

const COMPETENCE_FIELD_SELECT_CLASSNAMES = {
  base: "gap-0",
  mainWrapper: "gap-0",
  label: "hidden",
};

const TAG_FILTER_ITEMS = [
  "Enterprise",
  "Mid-market",
  "SMB",
  "Onboarding",
  "Inadimplente",
].map((tag) => ({ id: `tag_${tag}`, label: tag }));

function FilterCheckGroup({
  title,
  items,
  checked,
  onToggle,
}: {
  title: string;
  items: { id: string; label: string }[];
  checked: Record<string, boolean>;
  onToggle: (id: string, value: boolean) => void;
}) {
  return (
    <section className="mb-6">
      <span className="ds-section-title">{title}</span>
      <div className="flex flex-col gap-3">
        {items.map(({ id, label }) => (
          <FieldCheckbox
            key={id}
            isSelected={Boolean(checked[id])}
            onValueChange={(value) => onToggle(id, value)}
          >
            {label}
          </FieldCheckbox>
        ))}
      </div>
    </section>
  );
}

export function healthFiltersFromCheckboxState(
  checkboxIds: Record<string, boolean>,
): ClientHealthKey[] {
  return (Object.keys(CLIENT_HEALTH_FILTER_CHECKBOX_ID) as ClientHealthKey[]).filter(
    (key) => checkboxIds[CLIENT_HEALTH_FILTER_CHECKBOX_ID[key]],
  );
}

export function ClientesFilterDrawerBody({
  mode,
  checkboxIds,
  onToggleCheck,
  onToggleChecks,
  statusFilter,
  onStatusFilterChange,
  expandedProfitCenterReps,
  onExpandedProfitCenterRepsChange,
  competenceFrom,
  competenceTo,
  onCompetenceFromChange,
  onCompetenceToChange,
  renewalHorizonMonths = "3",
  onRenewalHorizonMonthsChange,
  productClientScope = "with",
  onProductClientScopeChange,
}: {
  mode: ClientesFilterDrawerMode;
  checkboxIds: Record<string, boolean>;
  onToggleCheck: (id: string, value: boolean) => void;
  onToggleChecks: (updates: Record<string, boolean>) => void;
  statusFilter: FilterDrawerStatus;
  onStatusFilterChange: (next: FilterDrawerStatus) => void;
  expandedProfitCenterReps: Record<string, boolean>;
  onExpandedProfitCenterRepsChange: (next: Record<string, boolean>) => void;
  competenceFrom?: string;
  competenceTo?: string;
  onCompetenceFromChange?: (key: string) => void;
  onCompetenceToChange?: (key: string) => void;
  renewalHorizonMonths?: string;
  onRenewalHorizonMonthsChange?: (value: string) => void;
  productClientScope?: "with" | "without";
  onProductClientScopeChange?: (value: "with" | "without") => void;
}) {
  const competenceItems = useMemo(() => MOCK_COMPETENCE_MONTHS, []);
  const competenceOptions = useMemo(
    () => competenceItems.map((m) => ({ key: m.key, label: m.label })),
    [competenceItems],
  );
  const [localRenewalHorizonMonths, setLocalRenewalHorizonMonths] = useState("3");
  const renewalMonthsValue = onRenewalHorizonMonthsChange
    ? (renewalHorizonMonths ?? "3")
    : localRenewalHorizonMonths;
  const setRenewalMonthsValue =
    onRenewalHorizonMonthsChange ?? setLocalRenewalHorizonMonths;

  return (
    <div className="flex flex-col gap-2 max-h-[70vh] overflow-y-auto pr-1">
      {mode === "clientes" || mode === "financial" ? (
        <section className="mb-6">
          <span className="ds-section-title !mb-1.5">Competência</span>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1 text-xs text-zinc-500">Competência inicial</p>
              <FieldSelect
                aria-label="Competência inicial"
                classNames={COMPETENCE_FIELD_SELECT_CLASSNAMES}
                items={competenceOptions}
                {...(mode === "financial"
                  ? {
                      selectedKeys: new Set([
                        competenceFrom ?? competenceOptions[0]?.key ?? "2025-09",
                      ]),
                      onSelectionChange: onCompetenceFromChange,
                    }
                  : { defaultSelectedKeys: new Set(["2025-07"]) })}
              />
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-500">Competência final</p>
              <FieldSelect
                aria-label="Competência final"
                classNames={COMPETENCE_FIELD_SELECT_CLASSNAMES}
                items={competenceOptions}
                {...(mode === "financial"
                  ? {
                      selectedKeys: new Set([
                        competenceTo ?? competenceOptions[0]?.key ?? "2025-09",
                      ]),
                      onSelectionChange: onCompetenceToChange,
                    }
                  : { defaultSelectedKeys: new Set(["2025-09"]) })}
              />
            </div>
          </div>
        </section>
      ) : null}
      <FilterCheckGroup
        title="Tipo"
        checked={checkboxIds}
        onToggle={onToggleCheck}
        items={[
          { id: "tipoBase", label: "Base" },
          { id: "tipoNovos", label: "Novos negócios" },
        ]}
      />
      <section className="mb-6">
        <span className="ds-section-title">Status</span>
        <div className="flex flex-col gap-3">
          <FieldCheckbox
            isSelected={statusFilter.ativo}
            onValueChange={(ativo) =>
              onStatusFilterChange({ ...statusFilter, ativo })
            }
          >
            Ativo
          </FieldCheckbox>
          <FieldCheckbox
            isSelected={statusFilter.inativo}
            onValueChange={(inativo) =>
              onStatusFilterChange({ ...statusFilter, inativo })
            }
          >
            Inativo
          </FieldCheckbox>
          <FieldCheckbox
            isSelected={Boolean(checkboxIds.statusTeste)}
            onValueChange={(value) => onToggleCheck("statusTeste", value)}
          >
            Teste
          </FieldCheckbox>
        </div>
      </section>
      <ProfitCenterFilterSection
        checked={checkboxIds}
        expandedReps={expandedProfitCenterReps}
        onToggleCheck={onToggleCheck}
        onToggleChecks={onToggleChecks}
        onExpandedRepsChange={onExpandedProfitCenterRepsChange}
      />
      <section className="mb-6">
        <span className="ds-section-title">Produtos</span>
        <div className="flex flex-col gap-5">
          {mode === "financial" && onProductClientScopeChange ? (
            <RadioGroup
              aria-label="Escopo de clientes por produto"
              orientation="horizontal"
              size="sm"
              value={productClientScope}
              onValueChange={(next) =>
                onProductClientScopeChange(next === "without" ? "without" : "with")
              }
              classNames={{
                base: "min-w-0 max-w-full gap-0 p-0 m-0",
                wrapper: "flex flex-row flex-nowrap items-center gap-x-4 p-0 m-0",
              }}
            >
              <Radio
                value="with"
                classNames={{
                  base: "m-0 inline-flex max-w-none items-center gap-1 p-0",
                  wrapper: "mr-0",
                  labelWrapper: "m-0 p-0",
                  label: defaultCheckboxClassNames.label,
                }}
              >
                Clientes com os produtos
              </Radio>
              <Radio
                value="without"
                classNames={{
                  base: "m-0 inline-flex max-w-none items-center gap-1 p-0",
                  wrapper: "mr-0",
                  labelWrapper: "m-0 p-0",
                  label: defaultCheckboxClassNames.label,
                }}
              >
                Clientes sem os produtos
              </Radio>
            </RadioGroup>
          ) : null}
          <div className="flex flex-col gap-3">
            {PRODUCT_FILTER_ITEMS.map(({ id, label }) => (
              <FieldCheckbox
                key={id}
                isSelected={Boolean(checkboxIds[id])}
                onValueChange={(value) => onToggleCheck(id, value)}
              >
                {label}
              </FieldCheckbox>
            ))}
          </div>
        </div>
      </section>
      <FilterCheckGroup
        title="Saúde do cliente"
        checked={checkboxIds}
        onToggle={onToggleCheck}
        items={CLIENT_HEALTH_FILTER_OPTIONS}
      />
      <FilterCheckGroup
        title="Tags"
        checked={checkboxIds}
        onToggle={onToggleCheck}
        items={TAG_FILTER_ITEMS}
      />
      {mode === "clientes" ? (
        <>
          <FilterCheckGroup
            title="Status da fatura"
            checked={checkboxIds}
            onToggle={onToggleCheck}
            items={INVOICE_STATUS_FILTER_OPTIONS.map(({ key, label }) => ({
              id: `inv_${key}`,
              label,
            }))}
          />
          <FilterCheckGroup
            title="Método de pagamento"
            checked={checkboxIds}
            onToggle={onToggleCheck}
            items={[
              { id: "payBoleto", label: "Boleto" },
              { id: "payTransfer", label: "Transferência bancária" },
            ]}
          />
          <FilterCheckGroup
            title="Upload de arquivos"
            checked={checkboxIds}
            onToggle={onToggleCheck}
            items={[
              { id: "uploadSemNota", label: "Faturas sem nota anexada" },
              { id: "uploadSemBoleto", label: "Faturas sem boleto anexado" },
            ]}
          />
        </>
      ) : null}
      <section className="mb-6">
        <span className="ds-section-title !mb-1">Renovação</span>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm text-zinc-700">
          <span>Renovação prevista para os próximos</span>
          <FieldInput
            type="text"
            inputMode="numeric"
            value={renewalMonthsValue}
            onValueChange={(value) => {
              const digits = value.replace(/\D/g, "").slice(0, 2);
              setRenewalMonthsValue(digits);
            }}
            aria-label="Meses para renovação prevista"
            className="w-[2.75rem] min-w-[2.75rem] shrink-0"
            classNames={{
              base: "min-w-[2.75rem]",
              inputWrapper: "h-9 min-h-9 px-1",
              input:
                "min-w-0 text-center text-sm px-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
            }}
          />
          <span>meses</span>
        </div>
      </section>
      <section className="mb-2">
        <span className="ds-section-title">Filtros condicionais</span>
        <div className="mb-3">
          <p className="text-xs text-zinc-500 mb-1">Faturamento</p>
          <div className="grid grid-cols-2 gap-3">
            <FieldSelect
              items={COMPARISON_OPERATORS}
              defaultSelectedKeys={new Set(["maior"])}
              aria-label="Operador de faturamento"
            />
            <FieldInput placeholder="Valor em R$" />
          </div>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-1">Consumo</p>
          <div className="grid grid-cols-2 gap-3">
            <FieldSelect
              items={COMPARISON_OPERATORS}
              defaultSelectedKeys={new Set(["maior"])}
              aria-label="Operador de consumo"
            />
            <FieldInput placeholder="% de consumo" />
          </div>
        </div>
      </section>
    </div>
  );
}