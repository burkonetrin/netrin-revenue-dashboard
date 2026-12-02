"use client";

import { useCallback, useState, type ReactNode } from "react";
import {
  ChartTooltipPortal,
  type ChartTooltipState,
} from "../ChartTooltipPortal";
import { TOOLTIP_BODY_CLASS } from "@/shared/constants/tooltip.constants";
import {
  InfoOutlineButton,
  type InfoOutlineIconSize,
} from "@/shared/components/InfoOutlineIcon";

interface MockHoverTipProps {
  content: ReactNode;
  children: ReactNode;
  interactive?: boolean;
}

export function MockHoverTip({
  content,
  children,
  interactive = false,
}: MockHoverTipProps) {
  const [tooltip, setTooltip] = useState<ChartTooltipState | null>(null);

  const show = useCallback(
    (e: React.MouseEvent) => {
      setTooltip({ x: e.clientX, y: e.clientY, content });
    },
    [content],
  );

  const move = useCallback((e: React.MouseEvent) => {
    setTooltip((prev) =>
      prev ? { ...prev, x: e.clientX, y: e.clientY } : null,
    );
  }, []);

  const hide = useCallback(() => setTooltip(null), []);

  return (
    <>
      <span
        className="inline-flex items-center"
        onMouseEnter={show}
        onMouseMove={move}
        onMouseLeave={hide}
      >
        {children}
      </span>
      <ChartTooltipPortal tooltip={tooltip} interactive={interactive} />
    </>
  );
}

interface MockInfoTooltipProps {
  content: ReactNode;
  size?: InfoOutlineIconSize;
  iconClassName?: string;
  ariaLabel?: string;
}

export function MockInfoTooltip({
  content,
  size = "md",
  iconClassName,
  ariaLabel = "Mais informações",
}: MockInfoTooltipProps) {
  return (
    <MockHoverTip content={<div className={TOOLTIP_BODY_CLASS}>{content}</div>}>
      <InfoOutlineButton
        aria-label={ariaLabel}
        size={size}
        iconClassName={iconClassName}
      />
    </MockHoverTip>
  );
}
