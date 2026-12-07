import type { SwitchProps } from "@heroui/react";

/** Toggles da Gestão Financeira: label em texto padrão e controle levemente menor que o `sm` default. */
export const financialToolbarSwitchClassNames: NonNullable<SwitchProps["classNames"]> = {
  wrapper: "w-9 h-5",
  thumb: "w-3.5 h-3.5 group-data-[pressed=true]:w-4",
  label: "text-sm font-normal text-foreground",
};