"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Spinner,
} from "@heroui/react";
import { ChevronDown } from "lucide-react";
import type { DynamicTableProps } from "./types";

export function DynamicTable<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = "Nenhum dado encontrado",
  classNames,
  layout = "auto",
  onRowClick,
  isRowClickable,
  sortDescriptor,
  onSortChange,
  expandable = false,
  expandColumnLabel,
  expandColumnHeaderEndContent,
  expandButtonLabel = "item",
  expandedContent,
  expandedContentClassName,
  expandedRowCellClassName,
  isRowExpandable,
  expandedRowKeys: externalExpandedRowKeys,
  onExpandedChange,
  isLoading,
  disableRowHover = false,
  getCellClassName,
  nestedRowContent,
  nestedRowExpandedKeys,
  nestedRowCellClassName,
  nestedRowInnerClassName,
}: DynamicTableProps<T>) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [internalExpandedRowKeys, setInternalExpandedRowKeys] = useState<
    Set<string | number>
  >(new Set());

  const expandedRowKeys = externalExpandedRowKeys ?? internalExpandedRowKeys;
  const setExpandedRowKeys =
    onExpandedChange || !externalExpandedRowKeys
      ? (key: string | number, isExpanded: boolean) => {
          if (onExpandedChange) {
            onExpandedChange(key, isExpanded);
          } else if (!externalExpandedRowKeys) {
            setInternalExpandedRowKeys((prev) => {
              const next = new Set(prev);
              if (isExpanded) next.add(key);
              else next.delete(key);
              return next;
            });
          }
        }
      : undefined;

  const displayColumns = useMemo(() => {
    if (!expandable) return columns;
    return [
      ...columns,
      {
        id: "__expand__",
        label: expandColumnLabel ?? "",
        align: expandColumnLabel ? ("start" as const) : ("end" as const),
        width: expandColumnHeaderEndContent ? 56 : expandColumnLabel ? 100 : 50,
      },
    ];
  }, [columns, expandable, expandColumnHeaderEndContent, expandColumnLabel]);

  const handleRowClick = (row: T) => {
    if (expandable && setExpandedRowKeys) {
      const key = keyExtractor(row);
      setExpandedRowKeys(key, !expandedRowKeys.has(key));
    }
    onRowClick?.(row);
  };

  return (
    <Table
      removeWrapper
      aria-label="Tabela dinâmica"
      layout={layout}
      sortDescriptor={sortDescriptor}
      onSortChange={onSortChange}
      classNames={{
        wrapper: classNames?.wrapper || "shadow-none",
        table: classNames?.table,
        th:
          classNames?.th ||
          "bg-gray-50 text-gray-700 font-semibold text-xs first:rounded-s-lg last:rounded-e-lg",
        td:
          classNames?.td ||
          "text-gray-900 border-b border-gray-200 h-12 text-xs align-top",
      }}
    >
      <TableHeader>
        {displayColumns.map((column) => (
          <TableColumn
            key={String(column.id)}
            align={column.align}
            width={column.width}
            className={column.headerClassName}
            allowsSorting={isMounted ? column.sortable : false}
          >
            {column.id === "__expand__" && expandColumnHeaderEndContent ? (
              <div className="flex w-full items-center justify-end gap-1">
                {column.label ? (
                  <span className="me-auto min-w-0 truncate">{column.label}</span>
                ) : null}
                {expandColumnHeaderEndContent}
              </div>
            ) : (
              column.label
            )}
          </TableColumn>
        ))}
      </TableHeader>
      <TableBody
        emptyContent={emptyMessage}
        isLoading={isLoading}
        loadingContent={<Spinner label="Carregando..." color="primary" />}
      >
        {data.map((row) => {
          const rowKey = keyExtractor(row);
          const isExpanded = expandable && expandedRowKeys.has(rowKey);
          const isNestedRowExpanded = Boolean(
            nestedRowContent &&
              nestedRowExpandedKeys?.has(rowKey),
          );
          const nestedContent = isNestedRowExpanded
            ? nestedRowContent?.(row)
            : null;
          const rowIsClickable = isRowClickable
            ? isRowClickable(row)
            : Boolean(onRowClick || expandable);

          return (
            <React.Fragment key={rowKey}>
              <TableRow
                className={
                  disableRowHover
                    ? rowIsClickable
                      ? "cursor-pointer"
                      : ""
                    : rowIsClickable
                      ? "hover:bg-gray-50 cursor-pointer"
                      : "hover:bg-gray-50"
                }
                onClick={() => handleRowClick(row)}
              >
                {displayColumns.map((column) => {
                  const canExpand = isRowExpandable
                    ? isRowExpandable(row)
                    : expandable;
                  if (column.id === "__expand__") {
                    return (
                      <TableCell key={String(column.id)} className="align-top">
                        <div
                          className={
                            expandColumnLabel
                              ? "flex justify-start pt-0.5"
                              : "flex justify-end pt-0.5"
                          }
                        >
                          {canExpand ? (
                            <ChevronDown
                              size={20}
                              className={`text-gray-400 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              aria-label={
                                isExpanded
                                  ? `Recolher ${expandButtonLabel}`
                                  : `Expandir ${expandButtonLabel}`
                              }
                            />
                          ) : null}
                        </div>
                      </TableCell>
                    );
                  }
                  return (
                    <TableCell
                      key={String(column.id)}
                      className={
                        [column.cellClassName, getCellClassName?.(row, column.id)]
                          .filter(Boolean)
                          .join(" ") || undefined
                      }
                    >
                      {column.render
                        ? column.render(
                            (row as Record<string, unknown>)[column.id as string],
                            row,
                          )
                        : String(
                            (row as Record<string, unknown>)[column.id as string] ??
                              "",
                          )}
                    </TableCell>
                  );
                })}
              </TableRow>
              {expandable && isExpanded && expandedContent ? (
                <TableRow>
                  <TableCell
                    colSpan={displayColumns.length}
                    className={expandedRowCellClassName ?? "p-0 bg-gray-50"}
                  >
                    <div className={expandedContentClassName ?? "p-4"}>
                      {expandedContent(row)}
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
              {nestedContent ? (
                <TableRow>
                  <TableCell
                    colSpan={displayColumns.length}
                    className={
                      nestedRowCellClassName ??
                      "p-0 border-b border-gray-200 align-top"
                    }
                  >
                    <div
                      className={
                        nestedRowInnerClassName ??
                        "border-l border-primary-100 bg-white px-4 py-2"
                      }
                    >
                      {nestedContent}
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
            </React.Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
