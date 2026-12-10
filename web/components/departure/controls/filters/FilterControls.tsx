import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Divider } from "@/web/components/core/Divider";
import {
  dummyFilterGroups,
  type FilterGroup,
} from "@/web/components/departure/controls/filters/dummy-filters";
import { Row } from "@/web/components/core/Row";
import { Switch } from "@/web/components/Switch";
import { Button } from "@/web/components/button/Button";
import { useState } from "preact/hooks";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { useTerminology } from "@/web/hooks/use-terminology";

type FilterControlsProps = {
  class?: string;
  availableFilterGroups: readonly FilterGroup[];
  selectedFilters: readonly string[];
  setSelectedFilters: (filters: readonly string[]) => void;
  onClose: () => void;
};

export function FilterControls(props: FilterControlsProps) {
  const filterGroups = dummyFilterGroups;

  const { pluralServicesTerm } = useTerminology();

  const [showArrivals, setShowArrivals] = useState(false);
  const [showSetDownOnly, setShowSetDownOnly] = useState(false);

  function toggleFilter(filterExpression: string) {
    const selectedFilters = props.selectedFilters;

    props.setSelectedFilters(
      selectedFilters.includes(filterExpression)
        ? selectedFilters.filter((x) => x !== filterExpression)
        : [...selectedFilters, filterExpression],
    );
  }

  return (
    <Column class={clsx(props.class, "gap-4 p-4")}>
      {/* my-1 just looks visually better for some reason :/ */}
      <TextBlock style="subtitle" class="mt-1">
        Filter services
      </TextBlock>
      <Divider />
      <Column class="max-h-80 overflow-y-auto gap-4">
        {filterGroups.map((group) => (
          <Column key={group.label} class="gap-2">
            <TextBlock style="strong">{group.label}</TextBlock>
            <Row wrap class="gap-1">
              {group.items.map((item) => (
                <Button
                  key={item.filterExpression}
                  theme={
                    props.selectedFilters.includes(item.filterExpression)
                      ? "accent"
                      : "default"
                  }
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
          onChange={setShowArrivals}
        />
        <Switch
          label={`Show set down only ${pluralServicesTerm}`}
          checked={showSetDownOnly}
          onChange={setShowSetDownOnly}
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
