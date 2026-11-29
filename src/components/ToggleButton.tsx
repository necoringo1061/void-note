import type { ComponentProps } from "react";
import { Button } from "./Button";

type Props = ComponentProps<typeof Button> & {
  isActive?: boolean;
};

export const ToggleButton = ({
  children,
  isActive = false,
  className = "",
  ...props
}: Props) => {
  return (
    <Button
      {...props}
      aria-pressed={isActive}
      className={`
        ${isActive ? "bg-button-active text-text-primary" : ""}
        ${className}
      `}
    >
      {children}
    </Button>
  );
};