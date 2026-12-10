import clsx from "clsx";
import type { ComponentChildren } from "preact";
import { useCallback, useRef, useState } from "preact/hooks";
import { Grid } from "@/web/components/core/Grid";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";
import { HoverSquareButtonHousing } from "@/web/components/button/housings/HoverSquareButtonHousing";
import { MingcuteDownLine } from "@/web/components/icons/MingcuteDownLine";
import type { Icon } from "@/web/components/icons/type";
import { useOnEscapeKey } from "@/web/hooks/use-on-escape-key";

// TODO: Review this file.

const dropdownClassList = [
  // Positioned relative to the controls as a whole (see `DepartureControls`),
  // not the individual button, so it can be full width on mobile.
  "absolute",
  "top-full",
  "mt-2",
  "not-desktop:left-2",
  "not-desktop:right-2",
  "desktop:w-1/2",

  "rounded-lg",
  "border",
  "border-soft-border",
  "bg-bg-dialog/97",
  "shadow-[0_0.125rem_0.25rem_var(--color-shadow-weak)]",

  "transition-[opacity,visibility,translate]",
  "duration-100",
];
const dropdownClasses = clsx(dropdownClassList);

const alignments = {
  left: "desktop:left-0",
  right: "desktop:right-0",
};

type ControlPopoverProps = {
  class?: string;
  icon: Icon;
  label: string;
  active: boolean;
  align: keyof typeof alignments;
  onOpen?: () => void;
  onClose?: () => void;
  children: (close: () => void) => ComponentChildren;
};

export function ControlPopover(props: ControlPopoverProps) {
  const [open, setOpen] = useState(false);

  // Helps `handleClose` deal with unstable `props.onClose` functions without
  // re-creating the callback every render.
  const propsRef = useRef(props);
  propsRef.current = props;

  function handleTriggerClick() {
    props.onOpen?.();
    setOpen(true);
  }

  const handleClose = useCallback(() => {
    propsRef.current.onClose?.();
    setOpen(false);
  }, []);

  const handleEscapeKey = useCallback(() => handleClose(), [handleClose]);
  useOnEscapeKey(handleEscapeKey);

  return (
    <Grid class={props.class}>
      <HoverSquareButtonHousing class="z-0" onClick={handleTriggerClick}>
        <Row xAlign="space-between" yAlign="center" class="p-4 gap-2 min-w-0">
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
      {open && <div class="fixed inset-0 z-1" onClick={handleClose} />}

      <Grid
        class={clsx(dropdownClasses, "z-2", alignments[props.align], {
          "invisible opacity-0 -translate-y-4": !open,
        })}
      >
        {props.children(handleClose)}
      </Grid>
    </Grid>
  );
}
