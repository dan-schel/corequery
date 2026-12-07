import clsx from "clsx";
import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { Grid } from "@/web/components/core/Grid";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";
import { HoverSquareButtonHousing } from "@/web/components/button/housings/HoverSquareButtonHousing";
import { MingcuteDownLine } from "@/web/components/icons/MingcuteDownLine";
import type { Icon } from "@/web/components/icons/type";

const dropdownClassList = [
  // Positioned relative to the controls as a whole (see `DepartureControls`),
  // not the individual button, so it can be full width on mobile.
  "absolute",
  "z-3",
  "top-full",
  "mt-1",
  "not-desktop:left-0",
  "not-desktop:right-0",
  "desktop:w-1/2",
  "p-4",

  "rounded-lg",
  "border",
  "border-soft-border",
  "bg-bg-dialog/95",
  "shadow-[0_0.25rem_1rem_var(--color-shadow-weak)]",

  "transition-[opacity,visibility,translate]",
  "duration-200",
];
const dropdownClasses = clsx(dropdownClassList);

const alignments = {
  left: "desktop:left-0",
  right: "desktop:right-0",
};

type ControlPopoverProps = {
  icon: Icon;
  label: string;
  active: boolean;
  align: keyof typeof alignments;
  onOpen?: () => void;
  children: (close: () => void) => ComponentChildren;
};

export function ControlPopover(props: ControlPopoverProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function handleTriggerClick() {
    props.onOpen?.();
    setOpen(true);
  }

  function close() {
    setOpen(false);
  }

  return (
    <Grid>
      <HoverSquareButtonHousing onClick={handleTriggerClick}>
        <Row xAlign="space-between" yAlign="center" class="p-4 gap-2">
          <Row yAlign="center" class="gap-2 shrink min-w-0">
            <VerticalBleed heightRem={getTextBoxHeightRem("text-md")}>
              <props.icon class="text-icon-lg text-fg" />
            </VerticalBleed>
            <TextBlock
              class="shrink min-w-0"
              style={props.active ? "strong" : "regular"}
              oneLine
            >
              {props.label}
            </TextBlock>
          </Row>
          <VerticalBleed heightRem={getTextBoxHeightRem("text-md")}>
            <MingcuteDownLine class="text-icon-lg text-fg" />
          </VerticalBleed>
        </Row>
      </HoverSquareButtonHousing>

      {/*
        Sits above everything (including the other control's button, whose
        housing uses z-0/z-1 internally) but below the dropdown, so clicks
        elsewhere only ever dismiss the dropdown.
      */}
      {open && <div class="fixed inset-0 z-2" onClick={close} />}

      <Grid
        class={clsx(dropdownClasses, alignments[props.align], {
          "invisible opacity-0 -translate-y-4": !open,
        })}
      >
        {props.children(close)}
      </Grid>
    </Grid>
  );
}
