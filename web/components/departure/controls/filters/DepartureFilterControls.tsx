import { useState } from "preact/hooks";
import { Column } from "@/web/components/core/Column";
import { Divider } from "@/web/components/core/Divider";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Button } from "@/web/components/button/Button";
import { Switch } from "@/web/components/Switch";
import { MingcuteFilterLine } from "@/web/components/icons/MingcuteFilterLine";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { ControlPopover } from "@/web/components/departure/controls/ControlPopover";
import { dummyFilterGroups } from "@/web/components/departure/controls/filters/dummy-filters";
import { useTerminology } from "@/web/hooks/use-terminology";

// TODO: Review this file.

export function DepartureFilterControls() {
  const filterGroups = dummyFilterGroups;

  const { pluralServicesTerm } = useTerminology();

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

  function toggleFilter(filterExpression: string) {
    setSelectedFilters(
      selectedFilters.includes(filterExpression)
        ? selectedFilters.filter((x) => x !== filterExpression)
        : [...selectedFilters, filterExpression],
    );
  }

  return (
    <ControlPopover
      icon={MingcuteFilterLine}
      label={label}
      active={active}
      align="right"
    >
      {(close) => (
        <Column class="gap-4 p-4">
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
              onClick={close}
            />
          </Column>
        </Column>
      )}
    </ControlPopover>
  );
}
