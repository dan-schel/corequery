import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Divider } from "@/web/components/core/Divider";
import {
  noArrivalsFilterExpression,
  notDropOffOnlyFilterExpression,
} from "@/web/components/departure/controls/filters/dummy-filters";
import { Row } from "@/web/components/core/Row";
import { Switch } from "@/web/components/Switch";
import { Button } from "@/web/components/button/Button";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { useTerminology } from "@/web/hooks/use-terminology";
import { FilterButton } from "@/web/components/departure/controls/filters/FilterButton";
import { itsOk } from "@dan-schel/js-utils";
import type { FodaStopDepartureFilterGroup } from "@/web/data/foundational-data/foda-stop-departure-filters";

type FilterControlsProps = {
  class?: string;
  availableFilterGroups: readonly FodaStopDepartureFilterGroup[];
  selectedFilters: readonly string[];
  setSelectedFilters: (filters: readonly string[]) => void;
  onClose: () => void;
};

export function FilterControls(props: FilterControlsProps) {
  const { pluralServicesTerm } = useTerminology();

  const showArrivals = !props.selectedFilters.includes(
    noArrivalsFilterExpression,
  );
  const showDropOffOnly = !props.selectedFilters.includes(
    notDropOffOnlyFilterExpression,
  );

  function toggleFilter(filterExpression: string) {
    const selectedFilters = props.selectedFilters;

    const matchingGroups = props.availableFilterGroups.filter((g) =>
      g.includesFilterExpression(filterExpression),
    );

    if (matchingGroups.length === 1) {
      const group = itsOk(matchingGroups[0]);
      const filtersInSameGroup = group.items.map((i) => i.filterExpression);

      const completesGroup = filtersInSameGroup.every((f) => {
        const isMe = f === filterExpression;
        const isSelected = selectedFilters.includes(f);

        return isMe ? !isSelected : isSelected;
      });

      // If the user has now selected every filter in the group, toggle all the
      // others in the group off so only the lastly toggled one stays on.
      if (completesGroup) {
        const newSelectedFilters = [
          ...selectedFilters.filter((x) => !filtersInSameGroup.includes(x)),
          filterExpression,
        ];
        props.setSelectedFilters(newSelectedFilters);
        return;
      }
    }

    // In literally any other case, just toggle the filter without trying to do
    // anything special.
    const alreadySelected = selectedFilters.includes(filterExpression);
    const newSelectedFilters = alreadySelected
      ? selectedFilters.filter((x) => x !== filterExpression)
      : [...selectedFilters, filterExpression];

    props.setSelectedFilters(newSelectedFilters);
  }

  function toggleArrivals() {
    toggleFilter(noArrivalsFilterExpression);
  }

  function toggleDropOffOnly() {
    toggleFilter(notDropOffOnlyFilterExpression);
  }

  return (
    <Column class={clsx(props.class, "gap-4 p-4")}>
      {/* mt-1 just looks visually better for some reason :/ */}
      <TextBlock style="subtitle" class="mt-1">
        Filter {pluralServicesTerm}
      </TextBlock>

      <Divider />

      <Column class="max-h-80 overflow-y-auto gap-6">
        {props.availableFilterGroups.map((group) => (
          <Column key={group.label} class="gap-3">
            <TextBlock style="strong">{group.label}</TextBlock>
            <Row wrap class="gap-1">
              {group.items.map((item) => (
                <FilterButton
                  key={item.filterExpression}
                  active={props.selectedFilters.includes(item.filterExpression)}
                  text={item.labelWithinGroup}
                  onClick={() => toggleFilter(item.filterExpression)}
                />
              ))}
            </Row>
          </Column>
        ))}
      </Column>

      <Divider />

      <Column class="gap-2">
        <Switch
          label="Show arrivals"
          checked={showArrivals}
          onChange={toggleArrivals}
        />
        <Switch
          label={`Show drop off only ${pluralServicesTerm}`}
          checked={showDropOffOnly}
          onChange={toggleDropOffOnly}
        />
        <Button
          class="self-end"
          theme="accent"
          icon={MingcuteCheckLine}
          text="Set"
          onClick={props.onClose}
        />
      </Column>
    </Column>
  );
}
