import type { ComponentProps } from "react";
import { Tooltip } from "./Tooltip";

type Props = ComponentProps<"button"> & {
  tooltip?: string;
  tooltipPosition?: "top" | "bottom" | "left" | "right";
};

export const Button = ({
  children,
  tooltip,
  tooltipPosition = "bottom",
  className = "",
  ...props
}: Props) => {
  const button = (
    <button
      type="button"
      {...props}
      aria-label={props["aria-label"] ?? tooltip}
      className={`
        flex items-center justify-center
        rounded-[5px]
        text-text-muted
        hover:bg-toggle-button-hover
        hover:text-text-primary
        active:bg-toggle-button-active
        ${className}
      `}
    >
      {children}
    </button>
  );

  return tooltip ? (
    <Tooltip text={tooltip} position={tooltipPosition}>
      {button}
    </Tooltip>
  ) : (
    button
  );
};