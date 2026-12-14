import { useMemo, useState } from "preact/hooks";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { DepartureControlsPopover } from "@/web/components/departure/controls/DepartureControlsPopover";
import { FilterControls } from "@/web/components/departure/controls/filters/FilterControls";
import type { FodaStopDepartureFilters } from "@/web/data/foundational-data/foda-stop-departure-filters";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";

export type DepartureFilterControlsProps = {
  class?: string;
  filters: FodaStopDepartureFilters;
  selectedFilter: DepartureFilterExpression;
  setSelectedFilter: (filter: DepartureFilterExpression) => void;
};

export function DepartureFilterControls(props: DepartureFilterControlsProps) {
  const { foda } = useFoundationalData();

  const [draftSelectedFilter, setDraftSelectedFilter] =
    useState<DepartureFilterExpression>(props.selectedFilter);

  const label = useMemo(
    () => props.filters.format(props.selectedFilter, foda),
    [foda, props.filters, props.selectedFilter],
  );

  const active = useMemo(
    () => props.filters.includesNonDefaultClauses(props.selectedFilter),
    [props.filters, props.selectedFilter],
  );

  function handleClose() {
    props.setSelectedFilter(draftSelectedFilter);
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
          filters={props.filters}
          selectedFilter={draftSelectedFilter}
          setSelectedFilter={setDraftSelectedFilter}
          onClose={close}
        />
      )}
    </DepartureControlsPopover>
  );
}
