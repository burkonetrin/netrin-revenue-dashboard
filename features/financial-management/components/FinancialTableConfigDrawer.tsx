"use client";

import { FieldCheckbox } from "@/design-system/ui";
import { DynamicDrawer } from "@/shared/components/DynamicDrawer";
import { defaultCheckboxClassNames } from "@/shared/styles/inputClassNames";
import { Button, Radio, RadioGroup } from "@heroui/react";
import {
  forwardRef,
  Fragment,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import type { CostManagementHierarchyLevel, CostManagementQuery } from "../types/costManagement.types";
import {
  buildFinancialTableColumnSections,
  financialTableVisibilityKey,
} from "../utils/financialTableColumnGroups.utils";
import { draftCompetenceRangeFromQuery } from "../utils/financialFilterDrawer.utils";
import { useFinancialTableColumnVisibility } from "./FinancialTableColumnVisibilityContext";

export type FinancialTableConfigDrawerHandle = {
  open: () => void;
};

interface FinancialTableConfigDrawerProps {
  query: CostManagementQuery;
  onQueryChange: (patch: Partial<CostManagementQuery>) => void;
  className?: string;
  showTrigger?: boolean;
}

interface DraftVisualizationPreferences {
  showSummaryTotals: boolean;
  costType: "reference" | "real";
  showInactive: boolean;
}

function VisualizationDrawerSubtitle({ children }: { children: string }) {
  return (
    <p className="m-0 text-base font-normal text-zinc-500 leading-snug">{children}</p>
  );
}

export const FinancialTableConfigDrawer = forwardRef<
  FinancialTableConfigDrawerHandle,
  FinancialTableConfigDrawerProps
>(function FinancialTableConfigDrawer(
  { query, onQueryChange, className, showTrigger = true },
  ref,
) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftVisibility, setDraftVisibility] = useState<Record<string, boolean>>({});
  const [draftPreferences, setDraftPreferences] = useState<DraftVisualizationPreferences>({
    showSummaryTotals: false,
    costType: "reference",
    showInactive: false,
  });
  const { visibility, replaceVisibility } = useFinancialTableColumnVisibility();

  const competenceRange = useMemo(
    () => draftCompetenceRangeFromQuery(query),
    [query],
  );

  const sections = useMemo(
    () =>
      buildFinancialTableColumnSections(
        query.hierarchy,
        query.referenceMonth,
        competenceRange,
      ),
    [competenceRange, query.hierarchy, query.referenceMonth],
  );

  const openDrawer = useCallback(() => {
    setDraftVisibility({ ...visibility });
    setDraftPreferences({
      showSummaryTotals: query.showSummaryTotals === true,
      costType: query.costType === "real" ? "real" : "reference",
      showInactive: query.showInactive === true,
    });
    setIsOpen(true);
  }, [
    query.costType,
    query.showInactive,
    query.showSummaryTotals,
    visibility,
  ]);

  useImperativeHandle(ref, () => ({ open: openDrawer }), [openDrawer]);

  const setDraftColumnVisible = (
    level: CostManagementHierarchyLevel,
    columnId: string,
    visible: boolean,
  ) => {
    const key = financialTableVisibilityKey(level, columnId);
    setDraftVisibility((previous) => ({ ...previous, [key]: visible }));
  };

  const isDraftColumnVisible = (level: CostManagementHierarchyLevel, columnId: string) => {
    const key = financialTableVisibilityKey(level, columnId);
    return draftVisibility[key] !== false;
  };

  const areAllSectionColumnsVisible = (
    level: CostManagementHierarchyLevel,
    columnIds: string[],
  ) => columnIds.every((columnId) => isDraftColumnVisible(level, columnId));

  const setAllSectionColumnsVisible = (
    level: CostManagementHierarchyLevel,
    columnIds: string[],
    visible: boolean,
  ) => {
    setDraftVisibility((previous) => {
      const next = { ...previous };
      for (const columnId of columnIds) {
        next[financialTableVisibilityKey(level, columnId)] = visible;
      }
      return next;
    });
  };

  const save = () => {
    replaceVisibility({ ...visibility, ...draftVisibility });
    onQueryChange({
      showSummaryTotals: draftPreferences.showSummaryTotals,
      costType: draftPreferences.costType,
      showInactive: draftPreferences.showInactive,
    });
    setIsOpen(false);
  };

  return (
    <section aria-label="Configuração de visualização" className={className ?? "inline-flex shrink-0"}>
      {showTrigger ? (
        <Button
          type="button"
          radius="sm"
          variant="bordered"
          color="default"
          className="h-10 text-sm"
          onPress={openDrawer}
        >
          Configurar visualização
        </Button>
      ) : null}

      <DynamicDrawer
        title="Configurar visualização"
        size="lg"
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) setIsOpen(false);
        }}
        dataTestId="financial-table-config-drawer"
        classNames={{
          base: "max-w-[456px] h-full",
          header: "font-bold text-gray-950 px-6 py-4",
          body: "flex-1! mb-0 overflow-y-auto px-6 pt-4 pb-8",
          footer: "border-t-0 pb-0! mt-auto !w-full px-6 pb-4 pt-0",
        }}
        component={
          <div className="flex flex-col gap-8">
            <section aria-label="Valores" className="flex flex-col gap-4">
              <VisualizationDrawerSubtitle>Valores</VisualizationDrawerSubtitle>
              <div className="flex flex-col gap-3">
                <RadioGroup
                  aria-label="Tipo de custo"
                  orientation="horizontal"
                  size="sm"
                  value={draftPreferences.costType}
                  onValueChange={(next) =>
                    setDraftPreferences((previous) => ({
                      ...previous,
                      costType: next === "real" ? "real" : "reference",
                    }))
                  }
                  classNames={{
                    base: "min-w-0 max-w-full gap-0 p-0 m-0",
                    wrapper: "flex flex-row flex-wrap items-center gap-x-4 gap-y-2 p-0 m-0",
                  }}
                >
                  <Radio
                    value="reference"
                    classNames={{
                      base: "m-0 inline-flex max-w-none items-center gap-1 p-0",
                      wrapper: "mr-0",
                      labelWrapper: "m-0 p-0",
                      label: defaultCheckboxClassNames.label,
                    }}
                  >
                    Usar custo de referência
                  </Radio>
                  <Radio
                    value="real"
                    classNames={{
                      base: "m-0 inline-flex max-w-none items-center gap-1 p-0",
                      wrapper: "mr-0",
                      labelWrapper: "m-0 p-0",
                      label: defaultCheckboxClassNames.label,
                    }}
                  >
                    Usar custo real
                  </Radio>
                </RadioGroup>
                <FieldCheckbox
                  isSelected={draftPreferences.showSummaryTotals}
                  onValueChange={(selected) =>
                    setDraftPreferences((previous) => ({
                      ...previous,
                      showSummaryTotals: selected,
                    }))
                  }
                >
                  Exibir dashboard com totais
                </FieldCheckbox>
              </div>
            </section>

            <section aria-label="Itens inativos" className="flex flex-col gap-4">
              <VisualizationDrawerSubtitle>Itens inativos</VisualizationDrawerSubtitle>
              <FieldCheckbox
                isSelected={draftPreferences.showInactive}
                onValueChange={(selected) =>
                  setDraftPreferences((previous) => ({
                    ...previous,
                    showInactive: selected,
                  }))
                }
              >
                Exibir itens inativos
              </FieldCheckbox>
            </section>

            <section aria-label="Colunas exibidas" className="flex flex-col gap-3">
              <VisualizationDrawerSubtitle>Colunas exibidas</VisualizationDrawerSubtitle>
              <div className="flex flex-col">
              {sections.map((section, sectionIndex) => {
                const columnIds = section.columns.map((column) => column.id);
                const allSelected = areAllSectionColumnsVisible(section.level, columnIds);

                return (
                  <Fragment key={section.level}>
                    {sectionIndex > 0 ? <DrawerSectionDivider /> : null}
                    <section aria-label={section.subtitle}>
                      <span className="ds-section-title">{section.subtitle}</span>
                      <div className="mt-4 flex flex-col gap-3">
                        <FieldCheckbox
                          isSelected={allSelected}
                          onValueChange={(selected) =>
                            setAllSectionColumnsVisible(section.level, columnIds, selected)
                          }
                        >
                          Marcar todos
                        </FieldCheckbox>
                        <div className="flex flex-col gap-3 ps-6">
                          {section.columns.map((column) => (
                            <FieldCheckbox
                              key={`${section.level}-${column.id}`}
                              isSelected={isDraftColumnVisible(section.level, column.id)}
                              onValueChange={(selected) =>
                                setDraftColumnVisible(section.level, column.id, selected)
                              }
                            >
                              {column.label}
                            </FieldCheckbox>
                          ))}
                        </div>
                      </div>
                    </section>
                  </Fragment>
                );
              })}
              </div>
            </section>
          </div>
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
            <Button color="primary" className="h-10 flex-1 min-w-[120px]" onPress={save}>
              Salvar
            </Button>
          </div>
        }
      />
    </section>
  );
});

function DrawerSectionDivider() {
  return (
    <div className="my-5 border-t border-zinc-200" role="separator" aria-hidden />
  );
}