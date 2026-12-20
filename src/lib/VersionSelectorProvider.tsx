import { ReactNode, useMemo, useState } from "react";
import {
  VersionSelectorContext,
  VersionSelectorState,
} from "@/lib/useVersionSelector";
import {
  VERSIONS_BY_GENERATION,
  VERSION_TO_GENERATION,
  VERSION_TO_GROUP,
} from "@/lib/versionGroups";

const LATEST_GENERATION = 9;

export const VersionSelectorProvider = ({
  introGen,
  children,
}: {
  introGen: number | null;
  children: ReactNode;
}) => {
  const [genOverride, setGenOverride] = useState<number | null>(null);
  const [versionOverride, setVersionOverride] = useState<string | null>(null);

  const value = useMemo<VersionSelectorState>(() => {
    const availableGenerations: number[] = [];
    if (introGen !== null) {
      for (let g = introGen; g <= LATEST_GENERATION; g++) {
        availableGenerations.push(g);
      }
    }

    const gen =
      introGen === null
        ? null
        : genOverride === null
          ? LATEST_GENERATION
          : Math.max(genOverride, introGen);

    let version: string | null = null;
    if (gen !== null) {
      if (
        versionOverride &&
        VERSION_TO_GENERATION[versionOverride] === gen
      ) {
        version = versionOverride;
      } else {
        const versions = VERSIONS_BY_GENERATION[gen] ?? [];
        version = versions[versions.length - 1] ?? null;
      }
    }

    const versionGroup = version ? VERSION_TO_GROUP[version] ?? null : null;

    return {
      gen,
      version,
      versionGroup,
      availableGenerations,
      setGen: setGenOverride,
      setVersion: setVersionOverride,
    };
  }, [introGen, genOverride, versionOverride]);

  return (
    <VersionSelectorContext.Provider value={value}>
      {children}
    </VersionSelectorContext.Provider>
  );
};
