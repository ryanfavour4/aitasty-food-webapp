import React from "react";
import { cn } from "@/lib/utils";

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      id,
      label,
      description,
      error,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const radioId = id || generatedId;
    const errorId = error ? `${radioId}-error` : undefined;
    const descId = description && !error ? `${radioId}-desc` : undefined;
    const describedBy = errorId || descId;

    return (
      <div className="space-y-1">
        <div className="flex items-start gap-2.5">
          <input
            ref={ref}
            type="radio"
            id={radioId}
            disabled={disabled}
            aria-describedby={describedBy}
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0 rounded-full border border-input accent-primary transition-all cursor-pointer",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-destructive",
              className
            )}
            {...props}
          />
          {label && (
            <label
              htmlFor={radioId}
              className={cn(
                "text-sm font-medium text-foreground select-none cursor-pointer",
                disabled && "cursor-not-allowed opacity-50"
              )}
            >
              {label}
            </label>
          )}
        </div>

        {description && !error && (
          <p id={descId} className="pl-6.5 text-xs text-muted-foreground">
            {description}
          </p>
        )}

        {error && (
          <p id={errorId} role="alert" className="pl-6.5 text-xs text-destructive font-medium">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Radio.displayName = "Radio";
