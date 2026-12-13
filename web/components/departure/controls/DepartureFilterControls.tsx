import { useMemo, useState } from "preact/hooks";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { DepartureControlsPopover } from "@/web/components/departure/controls/DepartureControlsPopover";
import { FilterControls } from "@/web/components/departure/controls/filters/FilterControls";
import type { FodaStopDepartureFilters } from "@/web/data/foundational-data/foda-stop-departure-filters";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";

export type DepartureFilterControlsProps = {
  class?: string;
  filters: FodaStopDepartureFilters;
  selectedFilters: readonly string[];
  setSelectedFilters: (filters: readonly string[]) => void;
};

export function DepartureFilterControls(props: DepartureFilterControlsProps) {
  const { foda } = useFoundationalData();

  const [draftSelectedFilters, setDraftSelectedFilters] = useState<
    readonly string[]
  >(props.selectedFilters);

  const label = useMemo(
    () => props.filters.format(props.selectedFilters, foda),
    [foda, props.filters, props.selectedFilters],
  );

  const active = useMemo(
    () => props.filters.includesNonDefaultFilters(props.selectedFilters),
    [props.filters, props.selectedFilters],
  );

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
          filters={props.filters}
          selectedFilters={draftSelectedFilters}
          setSelectedFilters={setDraftSelectedFilters}
          onClose={close}
        />
      )}
    </DepartureControlsPopover>
  );
}
