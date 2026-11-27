"use client";

import { useState, useCallback } from "react";
import { z } from "zod";
import { validateData } from "@/lib/validations/validate";

export interface UseFormOptions<T extends Record<string, unknown>> {
  initialValues: T;
  schema?: z.ZodType<T>;
  onSubmit: (values: T) => Promise<void> | void;
}

export interface UseFormReturn<T extends Record<string, unknown>> {
  values: T;
  errors: Record<string, string>;
  generalError: string | null;
  isSubmitting: boolean;
  setValue: <K extends keyof T>(field: K, value: T[K]) => void;
  setGeneralError: (error: string | null) => void;
  clearErrors: () => void;
  handleChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  reset: () => void;
}

/**
 * Lightweight, dependency-free form state hook.
 * Integrates native React state with Zod schema validation.
 */
export function useForm<T extends Record<string, unknown>>({
  initialValues,
  schema,
  onSubmit,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setValue = useCallback(<K extends keyof T>(field: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (prev[field as string]) {
        const next = { ...prev };
        delete next[field as string];
        return next;
      }
      return prev;
    });
  }, []);

  const handleChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const { name, value, type } = e.target;
      const checked = (e.target as HTMLInputElement).checked;

      setValue(
        name as keyof T,
        (type === "checkbox" ? checked : value) as T[keyof T]
      );
    },
    [setValue]
  );

  const clearErrors = useCallback(() => {
    setErrors({});
    setGeneralError(null);
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setGeneralError(null);
    setIsSubmitting(false);
  }, [initialValues]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setGeneralError(null);

      if (schema) {
        const validation = validateData(schema, values);
        if (!validation.success) {
          setErrors(validation.errors);
          setGeneralError(validation.firstError);
          return;
        }
      }

      setErrors({});
      setIsSubmitting(true);

      try {
        await onSubmit(values);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "An unexpected error occurred. Please try again.";
        setGeneralError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [schema, values, onSubmit]
  );

  return {
    values,
    errors,
    generalError,
    isSubmitting,
    setValue,
    setGeneralError,
    clearErrors,
    handleChange,
    handleSubmit,
    reset,
  };
}
