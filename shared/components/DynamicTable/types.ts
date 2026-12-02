import React from "react";

export interface DynamicTableSortDescriptor {
  column: string | number;
  direction: "ascending" | "descending";
}

export interface ColumnConfig<T> {
  id: keyof T | string;
  label: React.ReactNode;
  sortable?: boolean;
  align?: "start" | "center" | "end";
  width?: number;
  headerClassName?: string;
  cellClassName?: string;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface DynamicTableProps<T> {
  columns: ColumnConfig<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;
  emptyMessage?: string;
  width?: number;
  layout?: "auto" | "fixed";
  classNames?: {
    wrapper?: string;
    th?: string;
    td?: string;
    table?: string;
  };
  onRowClick?: (row: T) => void;
  isRowClickable?: (row: T) => boolean;
  sortDescriptor?: DynamicTableSortDescriptor;
  onSortChange?: (descriptor: DynamicTableSortDescriptor) => void;
  expandable?: boolean;
  expandColumnLabel?: string;
  /** Conteúdo alinhado à direita no cabeçalho da coluna de expansão (ex.: engrenagem). */
  expandColumnHeaderEndContent?: React.ReactNode;
  expandButtonLabel?: string;
  expandedContent?: (row: T) => React.ReactNode;
  expandedContentClassName?: string;
  expandedRowCellClassName?: string;
  isRowExpandable?: (row: T) => boolean;
  expandedRowKeys?: Set<string | number>;
  onExpandedChange?: (key: string | number, isExpanded: boolean) => void;
  isLoading?: boolean;
  disableRowHover?: boolean;
  /** Classes extras por célula (ex.: linha alta só na coluna de vencimento). */
  getCellClassName?: (row: T, columnId: keyof T | string) => string | undefined;
  /** Conteúdo em linha colspan abaixo da linha principal (expansão customizada). */
  nestedRowContent?: (row: T) => React.ReactNode | null;
  nestedRowExpandedKeys?: Set<string | number>;
  nestedRowCellClassName?: string;
  nestedRowInnerClassName?: string;
}
