import { useMemo, useState } from "preact/hooks";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { ControlPopover } from "@/web/components/departure/controls/ControlPopover";
import {
  defaultFilters,
  dummyFilterGroups,
  noArrivalsFilterExpression,
  noSetDownOnlyFilterExpression,
  type FilterGroup,
} from "@/web/components/departure/controls/filters/dummy-filters";
import { FilterControls } from "@/web/components/departure/controls/filters/FilterControls";

// TODO: Review this file.

export function DepartureFilterControls() {
  const filterGroups = dummyFilterGroups;

  const [selectedFilters, setSelectedFilters] =
    useState<readonly string[]>(defaultFilters);

  const { label, active } = useMemo(() => {
    const label = formatFilterString(selectedFilters, filterGroups);
    const active = areFiltersUnusual(selectedFilters);

    return { label, active };
  }, [filterGroups, selectedFilters]);

  return (
    <ControlPopover
      icon={MingcuteFilterLine}
      label={label}
      active={active}
      align="right"
    >
      {(close) => (
        <FilterControls
          availableFilterGroups={filterGroups}
          selectedFilters={selectedFilters}
          setSelectedFilters={setSelectedFilters}
          onClose={close}
        />
      )}
    </ControlPopover>
  );
}

function areFiltersUnusual(selectedFilters: readonly string[]) {
  // Note that we're not checking `selectedFilters != defaultFilters`, as just
  // toggling on "Show arrivals" or "Show set down only trains" is not strong
  // enough to be considered "unusual". You have to actually pick one of the
  // mainline filters.
  return selectedFilters.some((f) => !defaultFilters.includes(f));
}

function formatFilterString(
  selectedFilters: readonly string[],
  availableFilterGroups: readonly FilterGroup[],
) {
  const unusualFilters = selectedFilters.filter(
    (f) => !defaultFilters.includes(f),
  );

  if (unusualFilters.length === 0) {
    const showArrivals = !selectedFilters.includes(noArrivalsFilterExpression);
    const showSetDownOnly = !selectedFilters.includes(
      noSetDownOnlyFilterExpression,
    );

    if (showArrivals && showSetDownOnly) {
      return "All services (including arrivals and set down only)";
    } else if (showArrivals) {
      return "All services (including arrivals)";
    } else if (showSetDownOnly) {
      return "All services (including set down only)";
    } else {
      return "All services";
    }
  }

  const names = availableFilterGroups.flatMap((g) =>
    g.items
      .filter((i) => unusualFilters.includes(i.filterExpression))
      .map((i) => i.name),
  );

  // Not using listifyAnd/listifyOr because the and/or relationship between the
  // filters depends on the group, and so formatting that correctly would
  // complex, and likely an exercise in excessive bracket use. It means this
  // formatted string is somewhat flawed, but it should be discernible to the
  // user after they've seen the way the filter controls are laid out.
  return names.join(", ");
}
