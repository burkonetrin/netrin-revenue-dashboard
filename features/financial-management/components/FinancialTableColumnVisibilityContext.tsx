"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { FINANCIAL_NAME_COLUMN_ID } from "./FinancialTableColumnVisibility";
import type { CostManagementLevel } from "../types/costManagement.types";
import { financialTableVisibilityKey } from "../utils/financialTableColumnGroups.utils";

type VisibilityMap = Record<string, boolean>;

type FinancialTableColumnVisibilityContextValue = {
  visibility: VisibilityMap;
  setColumnVisible: (level: CostManagementLevel, columnId: string, visible: boolean) => void;
  isColumnVisible: (level: CostManagementLevel, columnId: string) => boolean;
  replaceVisibility: (next: VisibilityMap) => void;
};

const FinancialTableColumnVisibilityContext =
  createContext<FinancialTableColumnVisibilityContextValue | null>(null);

export function FinancialTableColumnVisibilityProvider({ children }: { children: ReactNode }) {
  const [visibility, setVisibility] = useState<VisibilityMap>({});

  const setColumnVisible = useCallback(
    (level: CostManagementLevel, columnId: string, visible: boolean) => {
      const key = financialTableVisibilityKey(level, columnId);
      setVisibility((previous) => ({ ...previous, [key]: visible }));
    },
    [],
  );

  const isColumnVisible = useCallback(
    (level: CostManagementLevel, columnId: string) => {
      if (columnId === FINANCIAL_NAME_COLUMN_ID) {
        return true;
      }
      const key = financialTableVisibilityKey(level, columnId);
      return visibility[key] !== false;
    },
    [visibility],
  );

  const replaceVisibility = useCallback((next: VisibilityMap) => {
    setVisibility(next);
  }, []);

  const value = useMemo(
    () => ({
      visibility,
      setColumnVisible,
      isColumnVisible,
      replaceVisibility,
    }),
    [visibility, setColumnVisible, isColumnVisible, replaceVisibility],
  );

  return (
    <FinancialTableColumnVisibilityContext.Provider value={value}>
      {children}
    </FinancialTableColumnVisibilityContext.Provider>
  );
}

export function useFinancialTableColumnVisibility() {
  const context = useContext(FinancialTableColumnVisibilityContext);
  if (!context) {
    throw new Error(
      "useFinancialTableColumnVisibility deve ser usado dentro de FinancialTableColumnVisibilityProvider",
    );
  }
  return context;
}