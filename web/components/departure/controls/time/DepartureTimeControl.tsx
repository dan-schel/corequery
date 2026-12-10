import { useState } from "preact/hooks";
import { Column } from "@/web/components/core/Column";
import { Divider } from "@/web/components/core/Divider";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Button } from "@/web/components/button/Button";
import { NumberWheel } from "@/web/components/NumberWheel";
import { MingcuteTimeLine } from "@/web/components/icons/MingcuteTimeLine";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { useNow } from "@/web/hooks/use-now";
import { formatDate, formatRelativeTime } from "@/web/data/time-formatting";
import { ControlPopover } from "@/web/components/departure/controls/ControlPopover";
import { DepartureTimeControlTimeInput } from "@/web/components/departure/controls/time/DepartureTimeControlTimeInput";

// TODO: Review this file.

type DepartureTimeControlProps = {
  time: Temporal.PlainDateTime | null;
  onTimeChange: (time: Temporal.PlainDateTime | null) => void;
};

export function DepartureTimeControl(props: DepartureTimeControlProps) {
  const { foda } = useFoundationalData();
  const { currentMinute } = useNow();
  const now = currentMinute
    .toZonedDateTimeISO(foda.formatTimezone)
    .toPlainDateTime();
  const [draftTime, setDraftTime] = useState(props.time ?? now);

  // Incremented each time the popover opens, so the time input remounts and
  // forgets any in-progress typing from last time.
  const [openCount, setOpenCount] = useState(0);

  function handleOpen() {
    setDraftTime(props.time ?? now);
    setOpenCount((x) => x + 1);
  }

  function handleTimeChange(time: Temporal.PlainTime) {
    setDraftTime(draftTime.withPlainTime(time));
  }

  function handleDateChange(date: Temporal.PlainDate) {
    setDraftTime(date.toPlainDateTime(draftTime.toPlainTime()));
  }

  return (
    <ControlPopover
      icon={MingcuteTimeLine}
      label={props.time == null ? "Now" : formatRelativeTime(props.time, now)}
      active={props.time != null}
      align="left"
      onOpen={handleOpen}
    >
      {(close) => (
        <Column class="gap-4 p-4">
          {/* my-1 just looks visually better for some reason :/ */}
          <TextBlock style="subtitle" class="my-1">
            Set departure time
          </TextBlock>
          <Button
            class="self-start"
            icon={MingcuteTimeLine}
            text="Now"
            onClick={() => {
              props.onTimeChange(null);
              close();
            }}
          />
          <Column class="gap-2">
            <Column>
              <Divider />
              <DepartureTimeControlTimeInput
                key={openCount}
                class="h-32"
                value={draftTime.toPlainTime()}
                onChange={handleTimeChange}
              />
              <Divider />
            </Column>
            <NumberWheel
              class="h-12"
              horizontal
              value={draftTime.toPlainDate()}
              onChange={handleDateChange}
              next={(d) => d.add({ days: 1 })}
              prev={(d) => d.subtract({ days: 1 })}
              stringify={(d) => formatDate(d)}
              textStyle="number-wheel-date"
              scrollMultiplier={1.2}
            />
            <Button
              class="self-end"
              theme="accent"
              icon={MingcuteCheckLine}
              text="Set"
              onClick={() => {
                props.onTimeChange(draftTime);
                close();
              }}
            />
          </Column>
        </Column>
      )}
    </ControlPopover>
  );
}
