import { useMemo, useState } from "preact/hooks";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { DepartureControlsPopover } from "@/web/components/departure/controls/DepartureControlsPopover";
import {
  defaultFilters,
  noArrivalsFilterExpression,
  notDropOffOnlyFilterExpression,
} from "@/web/components/departure/controls/filters/dummy-filters";
import { FilterControls } from "@/web/components/departure/controls/filters/FilterControls";
import { useTerminology } from "@/web/hooks/use-terminology";
import type { FodaStopDepartureFilterGroup } from "@/web/data/foundational-data/foda-stop-departure-filters";

export type DepartureFilterControlsProps = {
  class?: string;
  availableFilterGroups: FodaStopDepartureFilterGroup[];
  selectedFilters: readonly string[];
  setSelectedFilters: (filters: readonly string[]) => void;
};

export function DepartureFilterControls(props: DepartureFilterControlsProps) {
  const { pluralServicesTerm } = useTerminology();

  const [draftSelectedFilters, setDraftSelectedFilters] = useState<
    readonly string[]
  >(props.selectedFilters);

  const { label, active } = useMemo(() => {
    const label = formatFilterString(
      props.selectedFilters,
      props.availableFilterGroups,
      pluralServicesTerm,
    );

    const active = areFiltersInUse(props.selectedFilters);

    return { label, active };
  }, [props.availableFilterGroups, pluralServicesTerm, props.selectedFilters]);

  function handleClose() {
    props.setSelectedFilters(draftSelectedFilters);
  }

  return (
    <DepartureControlsPopover
      class={props.class}
      icon={MingcuteFilterLine}
      label={label}
      active={active}
      align="right"
      onClose={handleClose}
    >
      {(close) => (
        <FilterControls
          availableFilterGroups={props.availableFilterGroups}
          selectedFilters={draftSelectedFilters}
          setSelectedFilters={setDraftSelectedFilters}
          onClose={close}
        />
      )}
    </DepartureControlsPopover>
  );
}

function areFiltersInUse(selectedFilters: readonly string[]) {
  // Note that we're not checking `selectedFilters != defaultFilters`, as just
  // toggling on "Show arrivals" or "Show drop off only trains" is not strong
  // enough to be considered "unusual". You have to actually pick one of the
  // mainline filters.
  return selectedFilters.some((f) => !defaultFilters.includes(f));
}

function formatFilterString(
  selectedFilters: readonly string[],
  availableFilterGroups: readonly FodaStopDepartureFilterGroup[],
  pluralServicesTerm: string,
) {
  const unusualFilters = selectedFilters.filter(
    (f) => !defaultFilters.includes(f),
  );

  if (unusualFilters.length === 0) {
    const showArrivals = !selectedFilters.includes(noArrivalsFilterExpression);
    const showDropOffOnly = !selectedFilters.includes(
      notDropOffOnlyFilterExpression,
    );

    if (showArrivals && showDropOffOnly) {
      return `All ${pluralServicesTerm} (including arrivals and drop off only)`;
    } else if (showArrivals) {
      return `All ${pluralServicesTerm} (including arrivals)`;
    } else if (showDropOffOnly) {
      return `All ${pluralServicesTerm} (including drop off only)`;
    } else {
      return `All ${pluralServicesTerm}`;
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
