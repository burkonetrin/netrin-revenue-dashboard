"use client";

import type { ColumnConfig } from "@/shared/components/DynamicTable/types";
import { Checkbox, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { Settings } from "lucide-react";
import type { ReactNode, RefObject, SyntheticEvent } from "react";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FinancialTableRow } from "./financialAnalyticsTable.helpers";

export const FINANCIAL_NAME_COLUMN_ID = "name";
export const FINANCIAL_ACTIONS_COLUMN_ID = "actions";

export type FinancialColumnPickerMeta = {
  id: string;
  label: string;
};

export function buildColumnPickerMeta(
  columns: ColumnConfig<FinancialTableRow>[],
): FinancialColumnPickerMeta[] {
  return columns
    .filter(
      (column) =>
        String(column.id) !== FINANCIAL_NAME_COLUMN_ID &&
        String(column.id) !== FINANCIAL_ACTIONS_COLUMN_ID,
    )
    .map((column) => ({
      id: String(column.id),
      label: typeof column.label === "string" ? column.label : String(column.id),
    }));
}

export function useFinancialColumnVisibility(pickerMeta: FinancialColumnPickerMeta[]) {
  const metaKey = pickerMeta.map((column) => column.id).join("|");
  const [visibility, setVisibility] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setVisibility((previous) => {
      const next: Record<string, boolean> = { ...previous };
      for (const column of pickerMeta) {
        if (!(column.id in next)) {
          next[column.id] = true;
        }
      }
      for (const key of Object.keys(next)) {
        if (!pickerMeta.some((column) => column.id === key)) {
          delete next[key];
        }
      }
      return next;
    });
  }, [metaKey, pickerMeta]);

  const setColumnVisible = useCallback((columnId: string, visible: boolean) => {
    setVisibility((previous) => ({ ...previous, [columnId]: visible }));
  }, []);

  const isColumnVisible = useCallback(
    (columnId: string) => {
      if (columnId === FINANCIAL_NAME_COLUMN_ID || columnId === FINANCIAL_ACTIONS_COLUMN_ID) {
        return true;
      }
      return visibility[columnId] !== false;
    },
    [visibility],
  );

  return { visibility, setColumnVisible, isColumnVisible };
}

function stopTriggerPropagation(event: SyntheticEvent) {
  event.stopPropagation();
}

function findScrollParent(start: HTMLElement | null): HTMLElement {
  let parent = start?.parentElement ?? null;
  while (parent) {
    const style = getComputedStyle(parent);
    const scrollableY = /(auto|scroll)/.test(style.overflowY);
    const scrollableX = /(auto|scroll)/.test(style.overflowX);
    if (scrollableY || scrollableX) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return (document.scrollingElement ?? document.documentElement) as HTMLElement;
}

export const FinancialColumnVisibilityMenu = memo(function FinancialColumnVisibilityMenu({
  columns,
  visibility,
  onColumnVisibleChange,
}: {
  columns: FinancialColumnPickerMeta[];
  visibility: Record<string, boolean>;
  onColumnVisibleChange: (columnId: string, visible: boolean) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    scrollRef.current = findScrollParent(triggerRef.current);
  }, [isOpen]);

  return (
    <Popover
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      triggerRef={triggerRef as RefObject<HTMLElement>}
      scrollRef={scrollRef as RefObject<HTMLElement>}
      portalContainer={typeof document !== "undefined" ? document.body : undefined}
      placement="bottom-end"
      offset={4}
      shouldCloseOnScroll={false}
      shouldBlockScroll={false}
      updatePositionDeps={[columns.length, isOpen]}
      classNames={{
        base: "z-[100]",
        content:
          "max-h-none items-start overflow-visible overflow-x-visible overflow-y-visible",
      }}
    >
      <PopoverTrigger>
        <button
          ref={triggerRef}
          type="button"
          className="inline-flex shrink-0 items-center justify-center rounded-sm p-0.5 text-default-500 outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Mostrar ou ocultar colunas"
          aria-expanded={isOpen}
          onClick={stopTriggerPropagation}
          onKeyDown={stopTriggerPropagation}
        >
          <Settings size={15} aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-60 overflow-visible px-4 py-3"
        onClick={stopTriggerPropagation}
        onKeyDown={stopTriggerPropagation}
      >
        <div className="flex w-full flex-col items-start" role="group" aria-label="Colunas da tabela">
          <p className="mb-2.5 w-full text-left text-xs font-medium text-default-500">
            Colunas exibidas
          </p>
          <div className="flex w-full flex-col items-start gap-2">
          {columns.map((column) => (
            <Checkbox
              key={column.id}
              size="sm"
              isSelected={visibility[column.id] !== false}
              onValueChange={(selected) => onColumnVisibleChange(column.id, selected)}
              onClick={stopTriggerPropagation}
              onKeyDown={stopTriggerPropagation}
              classNames={{
                base: "m-0 w-full max-w-full items-start justify-start",
                wrapper: "me-2",
                label: "text-left text-xs text-default-700",
              }}
            >
              {column.label}
            </Checkbox>
          ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
});

export function buildFinancialColumnHeaderLabel(
  label: ColumnConfig<FinancialTableRow>["label"],
  menu: ReactNode,
): ReactNode {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5">
      <span className="min-w-0 truncate">{label}</span>
      {menu}
    </span>
  );
}