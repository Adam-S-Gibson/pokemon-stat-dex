import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useSpeciesList } from "@/lib/resources/speciesList";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { formatName } from "@/lib/utils";

export const SearchBar = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const { data } = useSpeciesList();

  const entries =
    data?.pokemonList.map((entry) => ({
      value: entry.id,
      label: formatName(entry.name),
    })) ?? [];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full">
      <Command
        shouldFilter
        className="pixel-panel-flat overflow-visible bg-(--color-gb-off) [&_[cmdk-input-wrapper]]:border-b-0"
      >
        <CommandInput
          placeholder="Select Pokemon..."
          value={query}
          onValueChange={setQuery}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="text-lg text-(--color-gb-ink) placeholder:text-(--color-gb-shadow)"
        />
        {open && (
          <CommandList className="pixel-panel-flat absolute top-full left-0 right-0 z-50 mt-1 max-h-75 bg-(--color-gb-off) shadow-[4px_4px_0_var(--color-gb-ink)]">
            <CommandEmpty className="py-4 text-center text-(--color-gb-shadow)">
              No pokemon found.
            </CommandEmpty>
            <CommandGroup>
              {entries.map((entry) => (
                <CommandItem
                  key={entry.value}
                  value={entry.label}
                  onSelect={() => {
                    setOpen(false);
                    setQuery("");
                    navigate(`/pokemon/${entry.value}`);
                  }}
                  className="text-base text-(--color-gb-ink) aria-selected:bg-(--color-gb-screen-light)"
                >
                  {entry.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        )}
      </Command>
    </div>
  );
};
