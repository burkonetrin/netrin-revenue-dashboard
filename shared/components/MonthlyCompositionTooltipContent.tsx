import { TOOLTIP_MUTED_CLASS } from "@/shared/constants/tooltip.constants";

export type MonthlyCompositionLine = {
  monthYear: string;
  value: number;
};

export function MonthlyCompositionTooltipContent({
  lines,
  formatValue,
}: {
  lines: MonthlyCompositionLine[];
  formatValue: (value: number) => string;
}) {
  return (
    <div className="flex flex-col gap-1">
      {lines.map((line) => (
        <p key={line.monthYear} className={`${TOOLTIP_MUTED_CLASS} m-0 whitespace-nowrap`}>
          {line.monthYear}: {formatValue(line.value)}
        </p>
      ))}
    </div>
  );
}