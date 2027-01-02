import { useMemo, useState } from "preact/hooks";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { DepartureControlsPopover } from "@/web/components/pages/stop/departure-controls/DepartureControlsPopover";
import { FilterControls } from "@/web/components/pages/stop/departure-controls/filters/FilterControls";
import type { FodaStopDepartureFilters } from "@/web/data/foundational-data/foda-stop-departure-filters";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";

export type DepartureFilterControlsProps = {
  class?: string;
  filters: FodaStopDepartureFilters;
  selectedFilter: DepartureFilterExpression;
  setSelectedFilter: (filter: DepartureFilterExpression) => void;
  preferSingleList: boolean;
  setPreferSingleList: (value: boolean) => void;
  isSingleListAnyway: boolean;
};

export function DepartureFilterControls(props: DepartureFilterControlsProps) {
  const { foda } = useFoundationalData();

  const [draftSelectedFilter, setDraftSelectedFilter] =
    useState<DepartureFilterExpression>(props.selectedFilter);
  const [draftPreferSingleList, setDraftPreferSingleList] = useState<boolean>(
    props.preferSingleList,
  );

  const forceSingleList = useMemo(() => {
    return props.filters.shouldForceSingleList(draftSelectedFilter, foda);
  }, [draftSelectedFilter, foda, props.filters]);

  const label = useMemo(
    () => props.filters.format(props.selectedFilter, foda),
    [foda, props.filters, props.selectedFilter],
  );

  const active = useMemo(
    () => props.selectedFilter.hasNonDefaultClauses(),
    [props.selectedFilter],
  );

  function handleClose() {
    props.setSelectedFilter(draftSelectedFilter);
    props.setPreferSingleList(draftPreferSingleList);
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
          preferSingleList={draftPreferSingleList}
          setPreferSingleList={setDraftPreferSingleList}
          forceSingleList={forceSingleList || props.isSingleListAnyway}
          onClose={close}
        />
      )}
    </DepartureControlsPopover>
  );
}
