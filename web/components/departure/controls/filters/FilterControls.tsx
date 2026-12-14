import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Divider } from "@/web/components/core/Divider";
import { Row } from "@/web/components/core/Row";
import { Switch } from "@/web/components/Switch";
import { Button } from "@/web/components/button/Button";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { useTerminology } from "@/web/hooks/use-terminology";
import { FilterButton } from "@/web/components/departure/controls/filters/FilterButton";
import { FodaStopDepartureFilters } from "@/web/data/foundational-data/foda-stop-departure-filters";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { useMemo, useState } from "preact/hooks";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";

type FilterControlsProps = {
  class?: string;
  filters: FodaStopDepartureFilters;
  selectedFilter: DepartureFilterExpression;
  setSelectedFilter: (filter: DepartureFilterExpression) => void;
  onClose: () => void;
};

export function FilterControls(props: FilterControlsProps) {
  const { foda } = useFoundationalData();
  const { pluralServicesTerm } = useTerminology();

  const availableFilterGroups = useMemo(
    () => props.filters.createGroups(foda),
    [props.filters, foda],
  );

  const showArrivals = props.selectedFilter.showArrivals;
  const showDropOffOnly = props.selectedFilter.showDropOffOnly;
  const [preferSingleList, setPreferSingleList] = useState(false);

  function toggleFilter(key: string, value: string) {
    const selectedFilter = props.selectedFilter;

    const group = availableFilterGroups.find((g) => g.key === key);
    if (group == null) return;

    const completesGroup = group.items.every((i) => {
      const isMe = i.value === value;
      const isSelected = selectedFilter.has(key, i.value);

      return isMe ? !isSelected : isSelected;
    });

    if (completesGroup) {
      // If the user has now selected every filter in the group, toggle all the
      // others in the group off so only the lastly toggled one stays on.
      props.setSelectedFilter(selectedFilter.replaceValues(key, [value]));
      return;
    } else {
      // Otherwise, just toggle the filter.
      props.setSelectedFilter(selectedFilter.toggleOrThrow(key, value));
    }
  }

  function toggleArrivals() {
    props.setSelectedFilter(props.selectedFilter.toggleShowArrivals());
  }

  function toggleDropOffOnly() {
    props.setSelectedFilter(props.selectedFilter.toggleShowDropOffOnly());
  }

  return (
    <Column class={clsx(props.class, "gap-4 p-4")}>
      {/* mt-1 just looks visually better for some reason :/ */}
      <TextBlock style="subtitle" class="mt-1">
        Filter {pluralServicesTerm}
      </TextBlock>

      <Divider />

      <Column class="max-h-80 overflow-y-auto gap-6">
        {availableFilterGroups.map((group) => (
          <Column key={group.key} class="gap-3">
            <TextBlock style="strong">{group.name}</TextBlock>
            <Row wrap class="gap-1">
              {group.items.map((item) => (
                <FilterButton
                  key={item.value}
                  active={props.selectedFilter.has(group.key, item.value)}
                  text={item.nameWithinGroup}
                  onClick={() => toggleFilter(group.key, item.value)}
                />
              ))}
            </Row>
          </Column>
        ))}
      </Column>

      <Divider />

      <Column class="gap-2" xAlign="left">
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

        {
          // TODO: Turn this purely decorative switch into something useful!
          //
          // For things like line filters at stops like Caulfield, there's no
          // reason to break the Citybound/Outbound separation, but certain
          // filters e.g. platforms at most stations, there is, so filters will
          // need to be able to specify whether use of that filter group should
          // force this switch to be on (and disabled).
          //
          // Otherwise, it's just a useful way to finally enable an "All trains"
          // departure feed at stations other than Flinders Street, which is
          // currently impossible.
        }
        <Switch
          label={`Show all ${pluralServicesTerm} in a single list`}
          checked={preferSingleList}
          onChange={setPreferSingleList}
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
