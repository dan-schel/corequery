import clsx from "clsx";
import { useEffect, useRef, useState } from "preact/hooks";
import { Button } from "@/web/components/button/Button";
import {
  TextBlock,
  type TextBlockProps,
} from "@/web/components/core/TextBlock";
import { MingcuteUpLine } from "@/web/components/icons/MingcuteUpLine";
import { MingcuteDownLine } from "@/web/components/icons/MingcuteDownLine";
import { MingcuteLeftLine } from "@/web/components/icons/MingcuteLeftLine";
import { MingcuteRightLine } from "@/web/components/icons/MingcuteRightLine";

// Drags shorter than this (in px) count as a click on the value.
const clickThresholdPx = 5;

// Offsets smaller than this snap straight back to zero.
const countsAsHome = 0.01;

// How far (as a fraction of a step) the wheel moves per pixel dragged.
const sensitivity = {
  vertical: { touch: 0.03, mouse: 0.06 },
  horizontal: { touch: 0.01, mouse: 0.02 },
};

// How far (as a percentage of the text's own size) the text travels per step.
const scrollDistance = { vertical: 100, horizontal: 120 };

type DragState = {
  lastPosition: number;
  length: number | null;
};

type NumberWheelProps<T> = {
  class?: string;
  value: T;
  onChange: (value: T) => void;
  next: (current: T) => T | null;
  prev: (current: T) => T | null;
  stringify: (value: T) => string;
  horizontal?: boolean;
  textStyle?: TextBlockProps["style"];
  onValueClick?: () => void;
};

export function NumberWheel<T>(props: NumberWheelProps<T>) {
  const horizontal = props.horizontal ?? false;
  const orientation = horizontal ? "horizontal" : "vertical";

  const [offset, setOffset] = useState(0);
  const offsetRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const animationRef = useRef<number | null>(null);

  // The drag handlers are attached to `window` for the duration of a drag, and
  // outlive re-renders, so they read the latest props through this ref.
  const latestPropsRef = useRef(props);
  latestPropsRef.current = props;

  useEffect(() => {
    return () => {
      if (animationRef.current != null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  function handlePointerDown(e: PointerEvent) {
    e.preventDefault();
    if (dragRef.current != null) return;

    stopAnimation();

    // Dragging can start from the buttons too, but releasing on them without
    // moving should be a button click, not a click on the value.
    const hitButton =
      e.target instanceof Element && e.target.closest("button") != null;

    dragRef.current = {
      lastPosition: getPointerPosition(e, horizontal),
      length: hitButton ? null : 0,
    };

    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);

      const drag = dragRef.current;
      dragRef.current = null;
      if (drag?.length != null && drag.length < clickThresholdPx) {
        latestPropsRef.current.onValueClick?.();
      }
      animateHome();
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }

  function handlePointerMove(e: PointerEvent) {
    const drag = dragRef.current;
    if (drag == null) return;

    const { next, prev, value, onChange } = latestPropsRef.current;
    const horizontal = latestPropsRef.current.horizontal ?? false;
    const orientation = horizontal ? "horizontal" : "vertical";
    const position = getPointerPosition(e, horizontal);
    const delta = position - drag.lastPosition;
    const pointer = e.pointerType === "mouse" ? "mouse" : "touch";

    drag.lastPosition = position;
    if (drag.length != null) drag.length += Math.abs(delta);

    let newOffset =
      offsetRef.current + delta * sensitivity[orientation][pointer];
    let newValue = value;

    while (newOffset > 0.5) {
      const nextValue = next(newValue);
      if (nextValue == null) {
        newOffset = 0.5;
        break;
      }
      newValue = nextValue;
      newOffset--;
    }
    while (newOffset < -0.5) {
      const prevValue = prev(newValue);
      if (prevValue == null) {
        newOffset = -0.5;
        break;
      }
      newValue = prevValue;
      newOffset++;
    }

    if (newValue !== value) onChange(newValue);
    updateOffset(newOffset);
  }

  function handlePrevButton() {
    const prevValue = props.prev(props.value);
    if (prevValue == null) return;

    props.onChange(prevValue);
    updateOffset(1);
    animateHome();
  }

  function handleNextButton() {
    const nextValue = props.next(props.value);
    if (nextValue == null) return;

    props.onChange(nextValue);
    updateOffset(-1);
    animateHome();
  }

  function animateHome() {
    stopAnimation();

    const step = () => {
      if (Math.abs(offsetRef.current) < countsAsHome) {
        updateOffset(0);
        animationRef.current = null;
        return;
      }

      updateOffset(offsetRef.current * 0.8);
      animationRef.current = requestAnimationFrame(step);
    };

    animationRef.current = requestAnimationFrame(step);
  }

  function stopAnimation() {
    if (animationRef.current == null) return;
    cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
  }

  function updateOffset(value: number) {
    offsetRef.current = value;
    setOffset(value);
  }

  const alternate =
    offset >= 0 ? props.next(props.value) : props.prev(props.value);
  const alternateOffset = offset + (offset > 0 ? -1 : 1);
  const distance = scrollDistance[orientation];

  // The wheel itself is a raw element since it needs to capture pointer events
  // and provide CSS variables for the text transforms.
  return (
    <div
      class={clsx(
        props.class,
        "grid relative overflow-hidden touch-none select-none",
        horizontal
          ? "grid-cols-[2rem_1fr_2rem] min-w-40 min-h-8"
          : "grid-rows-[2rem_1fr_2rem] min-w-12 min-h-24",
      )}
      style={{
        "--current-transform": buildTransform(offset * distance, horizontal),
        "--alternate-transform": buildTransform(
          alternateOffset * distance,
          horizontal,
        ),
        "--alternate-opacity": Math.abs(offset),
      }}
      onPointerDown={handlePointerDown}
    >
      <Button
        theme="hover"
        icon={horizontal ? MingcuteLeftLine : MingcuteUpLine}
        onClick={handlePrevButton}
      />
      <TextBlock
        class={clsx(valueClasses, "[transform:var(--current-transform)]")}
        style={props.textStyle}
      >
        {props.stringify(props.value)}
      </TextBlock>
      <TextBlock
        class={clsx(
          valueClasses,
          "[transform:var(--alternate-transform)] opacity-[var(--alternate-opacity)]",
        )}
        style={props.textStyle}
      >
        {alternate == null ? "" : props.stringify(alternate)}
      </TextBlock>
      <Button
        theme="hover"
        class={horizontal ? "col-start-3" : "row-start-3"}
        icon={horizontal ? MingcuteRightLine : MingcuteDownLine}
        onClick={handleNextButton}
      />
    </div>
  );
}

const valueClasses = "absolute top-1/2 left-1/2 w-max pointer-events-none";

function getPointerPosition(e: PointerEvent, horizontal: boolean) {
  return horizontal ? -e.pageX : -e.pageY;
}

function buildTransform(percentage: number, horizontal: boolean) {
  const shift = `calc(-50% - ${percentage.toFixed(3)}%)`;
  return horizontal ? `translate(${shift}, -50%)` : `translate(-50%, ${shift})`;
}
