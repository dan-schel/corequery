import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Divider } from "@/web/components/core/Divider";
import { Row } from "@/web/components/core/Row";
import { Switch } from "@/web/components/Switch";
import { Button } from "@/web/components/button/Button";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { useTerminology } from "@/web/hooks/use-terminology";
import { FilterButton } from "@/web/components/pages/stop/departure-controls/filters/FilterButton";
import { FodaStopDepartureFilters } from "@/web/data/foundational-data/foda-stop-departure-filters";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { useMemo } from "preact/hooks";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import { MingcuteRefresh3Line } from "@/web/components/icons/MingcuteRefresh3Line";
import { UilInfoCircle } from "@/web/components/icons/UilInfoCircle";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";

type FilterControlsProps = {
  class?: string;
  filters: FodaStopDepartureFilters;
  selectedFilter: DepartureFilterExpression;
  setSelectedFilter: (filter: DepartureFilterExpression) => void;
  preferSingleList: boolean;
  setPreferSingleList: (value: boolean) => void;
  forceSingleList: boolean;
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
      props.setSelectedFilter(selectedFilter.setValues(key, [value]));
      return;
    } else {
      // Otherwise, just toggle the filter.
      props.setSelectedFilter(selectedFilter.toggle(key, value));
    }
  }

  function handleToggleArrivals() {
    props.setSelectedFilter(props.selectedFilter.toggleShowArrivals());
  }

  function handleToggleDropOffOnly() {
    props.setSelectedFilter(props.selectedFilter.toggleShowDropOffOnly());
  }

  function handleReset() {
    props.setSelectedFilter(DepartureFilterExpression.DEFAULT);
    props.setPreferSingleList(false);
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
            {group.infoString != null && (
              <Row class="gap-1 my-1">
                <VerticalBleed heightRem={getTextBoxHeightRem("text-sm")}>
                  <UilInfoCircle class="text-fg text-icon-md" />
                </VerticalBleed>
                <TextBlock style="small" class="shrink">
                  {group.infoString}
                </TextBlock>
              </Row>
            )}
            <Row wrap class="gap-1">
              {group.items.map((item) => (
                <FilterButton
                  key={item.value}
                  active={props.selectedFilter.has(group.key, item.value)}
                  text={item.nameWithinGroup}
                  onClick={() => toggleFilter(group.key, item.value)}
                  style={group.buttonStyle}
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
          onChange={handleToggleArrivals}
        />
        <Switch
          label={`Show drop off only ${pluralServicesTerm}`}
          checked={showDropOffOnly}
          onChange={handleToggleDropOffOnly}
        />
        <Switch
          label={`Show all ${pluralServicesTerm} in a single list`}
          checked={props.preferSingleList || props.forceSingleList}
          onChange={props.setPreferSingleList}
          disabled={props.forceSingleList}
        />
      </Column>
      <Row xAlign="space-between">
        <Button
          class="self-end"
          icon={MingcuteRefresh3Line}
          text="Reset"
          onClick={handleReset}
        />
        <Button
          class="self-end"
          theme="accent"
          icon={MingcuteCheckLine}
          text="Set"
          onClick={props.onClose}
        />
      </Row>
    </Column>
  );
}
