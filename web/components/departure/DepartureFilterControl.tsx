import { useState } from "preact/hooks";
import { Column } from "@/web/components/core/Column";
import { Divider } from "@/web/components/core/Divider";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Button } from "@/web/components/button/Button";
import { Switch } from "@/web/components/Switch";
import { ControlPopover } from "@/web/components/departure/ControlPopover";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";

type FilterGroup = {
  readonly label: string;
  readonly items: readonly {
    readonly name: string;
    readonly labelWithinGroup: string;
    readonly filterExpression: string;
  }[];
};

// TODO: Replace with the stop's `departureFilters.customGroups` from the
// foundational data, and actually apply the selection to the departure feeds.
const exampleFilterGroups: readonly FilterGroup[] = [
  {
    label: "Example filters",
    items: [
      {
        name: "Example option A",
        labelWithinGroup: "Option A",
        filterExpression: "example:a",
      },
      {
        name: "Example option B",
        labelWithinGroup: "Option B",
        filterExpression: "example:b",
      },
    ],
  },
];

export function DepartureFilterControl() {
  const [selectedFilters, setSelectedFilters] = useState<readonly string[]>([]);
  const [showArrivals, setShowArrivals] = useState(false);
  const [showSetDownOnly, setShowSetDownOnly] = useState(false);

  const selectedNames = exampleFilterGroups.flatMap((g) =>
    g.items
      .filter((i) => selectedFilters.includes(i.filterExpression))
      .map((i) => i.name),
  );
  const label =
    selectedNames.length > 0 ? selectedNames.join(", ") : "All services";
  const active = selectedFilters.length > 0 || showArrivals || showSetDownOnly;

  function toggleFilter(filterExpression: string) {
    setSelectedFilters(
      selectedFilters.includes(filterExpression)
        ? selectedFilters.filter((x) => x !== filterExpression)
        : [...selectedFilters, filterExpression],
    );
  }

  return (
    <ControlPopover icon={MingcuteFilterLine} label={label} active={active}>
      {(close) => (
        <Column class="gap-4">
          <TextBlock style="subtitle">Filter services</TextBlock>
          <TextBlock style="small-weak">
            These example filters do not affect departures yet.
          </TextBlock>
          <Divider />
          <Column class="max-h-80 overflow-y-auto gap-4">
            {exampleFilterGroups.map((group) => (
              <Column key={group.label} class="gap-2">
                <TextBlock style="strong">{group.label}</TextBlock>
                <Row wrap class="gap-1">
                  {group.items.map((item) => (
                    <Button
                      key={item.filterExpression}
                      theme={
                        selectedFilters.includes(item.filterExpression)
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
          <Switch
            label="Show arrivals"
            checked={showArrivals}
            onChange={setShowArrivals}
          />
          <Switch
            label="Show set down only services"
            checked={showSetDownOnly}
            onChange={setShowSetDownOnly}
          />
          <Button
            class="self-end"
            theme="accent"
            icon={MingcuteCheckLine}
            text="Set"
            onClick={close}
          />
        </Column>
      )}
    </ControlPopover>
  );
}
