import clsx from "clsx";
import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { Grid } from "@/web/components/core/Grid";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";
import { HoverSquareButtonHousing } from "@/web/components/button/housings/HoverSquareButtonHousing";
import { MingcuteDownLine } from "@/web/components/icons/MingcuteDownLine";
import type { Icon } from "@/web/components/icons/type";

const viewportMarginPx = 8;
const minWidthPx = 288;
const gapPx = 4;

const popoverClassList = [
  "fixed",
  "inset-auto",
  "m-0",
  "max-h-[calc(100dvh-1rem)]",
  "max-w-[calc(100vw-1rem)]",
  "overflow-y-auto",
  "p-4",

  "rounded-lg",
  "border",
  "border-soft-border",
  "bg-bg-dialog/95",
  "shadow-[0_0.25rem_1rem_var(--color-shadow-weak)]",

  // Fade and slide in/out. The `display` and `overlay` transitions are what
  // allow the popover to animate out, rather than disappearing instantly.
  "transition-[opacity,translate,display,overlay]",
  "transition-discrete",
  "duration-200",
  "opacity-0",
  "-translate-y-4",
  "open:opacity-100",
  "open:translate-y-0",
  "starting:open:opacity-0",
  "starting:open:-translate-y-4",
];
const popoverClasses = clsx(popoverClassList);

type ControlPopoverProps = {
  icon: Icon;
  label: string;
  active: boolean;
  onOpen?: () => void;
  children: (close: () => void) => ComponentChildren;
};

export function ControlPopover(props: ControlPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const popover = popoverRef.current;
    if (popover == null) return;

    function handleToggle(event: ToggleEvent) {
      setOpen(event.newState === "open");
    }

    popover.addEventListener("toggle", handleToggle);
    return () => popover.removeEventListener("toggle", handleToggle);
  }, []);

  useEffect(() => {
    if (!open) return;

    const popover = popoverRef.current;
    if (popover == null) return;

    // We use `popover="manual"` rather than `"auto"`, because the trigger
    // button can't be given a `popovertarget`, so we'd otherwise have the
    // classic issue where clicking the trigger light-dismisses the popover and
    // then immediately reopens it. That means we handle dismissal ourselves.
    const handlePointerDown = (event: PointerEvent) => {
      const anchor = popover.parentElement;
      const isInside =
        event.target instanceof Node && anchor?.contains(event.target) === true;
      if (!isInside) popover.hidePopover();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") popover.hidePopover();
    };

    positionPopover(popover);
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open]);

  function handleReposition() {
    const popover = popoverRef.current;
    if (popover != null) positionPopover(popover);
  }

  function handleTriggerClick() {
    const popover = popoverRef.current;
    if (popover == null) return;

    if (popover.matches(":popover-open")) {
      popover.hidePopover();
    } else {
      props.onOpen?.();
      popover.showPopover();
    }
  }

  function close() {
    popoverRef.current?.hidePopover();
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
      <div ref={popoverRef} popover="manual" class={popoverClasses}>
        {props.children(close)}
      </div>
    </Grid>
  );
}

function positionPopover(popover: HTMLElement) {
  const anchor = popover.parentElement;
  if (anchor == null) return;

  const rect = anchor.getBoundingClientRect();
  const maxWidth = window.innerWidth - viewportMarginPx * 2;
  const width = Math.min(Math.max(rect.width, minWidthPx), maxWidth);
  const maxLeft = window.innerWidth - width - viewportMarginPx;
  popover.style.width = `${width}px`;
  popover.style.left = `${clamp(rect.left, viewportMarginPx, maxLeft)}px`;

  const height = popover.getBoundingClientRect().height;
  const maxTop = window.innerHeight - height - viewportMarginPx;
  popover.style.top = `${clamp(rect.bottom + gapPx, viewportMarginPx, maxTop)}px`;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}
