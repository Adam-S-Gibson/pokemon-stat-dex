import { createContext, useContext } from "react";

export interface VersionSelectorState {
  gen: number | null;
  version: string | null;
  versionGroup: string | null;
  availableGenerations: number[];
  setGen: (gen: number) => void;
  setVersion: (version: string) => void;
}

export const VersionSelectorContext =
  createContext<VersionSelectorState | null>(null);

export const useVersionSelector = (): VersionSelectorState => {
  const ctx = useContext(VersionSelectorContext);
  if (!ctx) {
    throw new Error(
      "useVersionSelector must be used within VersionSelectorProvider",
    );
  }
  return ctx;
};
