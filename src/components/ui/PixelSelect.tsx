import { useMemo, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export interface PixelSelectOption {
  value: string;
  label: string;
  group?: string;
  hint?: string;
}

interface PixelSelectProps {
  value: string | null;
  options: PixelSelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
}

export const PixelSelect = ({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = "Select…",
  className = "",
}: PixelSelectProps) => {
  const [open, setOpen] = useState(false);

  const groupedOrder = useMemo(() => {
    const order: string[] = [];
    const groups = new Map<string, PixelSelectOption[]>();
    for (const opt of options) {
      const g = opt.group ?? "";
      if (!groups.has(g)) {
        groups.set(g, []);
        order.push(g);
      }
      groups.get(g)!.push(opt);
    }
    return order.map((g) => [g, groups.get(g)!] as const);
  }, [options]);

  const selected = options.find((o) => o.value === value) ?? null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className={`pixel-button flex items-center gap-2 ${className}`}
        >
          <span>{selected ? selected.label : placeholder}</span>
          <span className="opacity-75">{open ? "▲" : "▼"}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="pixel-panel-flat w-auto min-w-[12rem] p-0 bg-(--color-gb-off) border-0 rounded-none shadow-[4px_4px_0_var(--color-gb-ink)]"
      >
        <Command shouldFilter={false} className="bg-(--color-gb-off)">
          <CommandList className="max-h-80">
            {groupedOrder.map(([group, opts]) => (
              <CommandGroup
                key={group || "default"}
                heading={group || undefined}
                className="[&_[cmdk-group-heading]]:font-pixel [&_[cmdk-group-heading]]:text-[0.55rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-(--color-gb-shadow)"
              >
                {opts.map((opt) => {
                  const isActive = opt.value === value;
                  return (
                    <CommandItem
                      key={opt.value}
                      value={opt.value}
                      onSelect={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`text-base text-(--color-gb-ink) aria-selected:bg-(--color-gb-screen-light) ${
                        isActive ? "bg-(--color-gb-screen-light)" : ""
                      }`}
                    >
                      <span>{opt.label}</span>
                      {opt.hint && (
                        <span className="ml-2 text-(--color-gb-shadow) text-sm">
                          {opt.hint}
                        </span>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
