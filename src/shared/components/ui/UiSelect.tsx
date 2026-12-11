"use client";

import { Portal } from "@ark-ui/react/portal";
import { Select, createListCollection } from "@ark-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { useMemo, type ReactNode } from "react";

export interface UiSelectItem {
  value: string;
  label: string;
  /** Texto extra a la derecha de la opción, p. ej. «(pronto)». */
  hint?: string;
  isDisabled?: boolean;
}

interface UiSelectProps {
  label: string;
  items: readonly UiSelectItem[];
  value: string;
  icon?: ReactNode;
  className?: string;
  onValueChange: (value: string) => void;
}

/**
 * Select de Ark con la etiqueta dentro de la caja: icono, etiqueta corta y
 * valor. La etiqueta real queda para lectores de pantalla.
 */
export function UiSelect({
  label,
  items,
  value,
  icon,
  className,
  onValueChange,
}: UiSelectProps) {
  const collection = useMemo(
    () =>
      createListCollection({
        items: [...items],
        isItemDisabled: (item) => item.isDisabled === true,
      }),
    [items],
  );

  return (
    <Select.Root
      collection={collection}
      value={[value]}
      positioning={{ sameWidth: true, gutter: 6 }}
      className={className}
      onValueChange={(details) => {
        const next = details.value[0];
        if (next) onValueChange(next);
      }}
    >
      <Select.Label className="sr-only">{label}</Select.Label>
      <Select.Control>
        <Select.Trigger className="min-h-[2.9rem] cursor-pointer gap-[.45rem] text-left">
          {icon}
          <span
            className="text-caption text-fg-muted whitespace-nowrap"
            aria-hidden="true"
          >
            {label}
          </span>
          <Select.ValueText className="min-w-0 flex-1 truncate font-semibold" />
          <Select.Indicator className="text-fg-muted transition-transform duration-150 data-[state=open]:rotate-180">
            <ChevronDown className="size-4" aria-hidden="true" />
          </Select.Indicator>
        </Select.Trigger>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content className="max-h-[min(22rem,60vh)] overflow-y-auto">
            {items.map((item) => (
              <Select.Item key={item.value} item={item}>
                <Select.ItemText className="flex-1">
                  {item.label}
                </Select.ItemText>
                {item.hint ? (
                  <span className="text-caption text-fg-muted">
                    {item.hint}
                  </span>
                ) : null}
                <Select.ItemIndicator>
                  <Check className="size-4" aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
      <Select.HiddenSelect />
    </Select.Root>
  );
}
