import { useState } from "preact/hooks";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { ControlPopover } from "@/web/components/departure/controls/ControlPopover";
import { dummyFilterGroups } from "@/web/components/departure/controls/filters/dummy-filters";
import { FilterControls } from "@/web/components/departure/controls/filters/FilterControls";

// TODO: Review this file.

export function DepartureFilterControls() {
  const filterGroups = dummyFilterGroups;

  const [selectedFilters, setSelectedFilters] = useState<readonly string[]>([]);

  const [showArrivals, setShowArrivals] = useState(false);
  const [showSetDownOnly, setShowSetDownOnly] = useState(false);

  const selectedNames = filterGroups.flatMap((g) =>
    g.items
      .filter((i) => selectedFilters.includes(i.filterExpression))
      .map((i) => i.name),
  );
  const label =
    selectedNames.length > 0 ? selectedNames.join(", ") : "All services";
  const active = selectedFilters.length > 0 || showArrivals || showSetDownOnly;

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
