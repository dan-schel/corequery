import { TextBlock } from "@/web/components/core/TextBlock";
import { LinkText } from "@/web/components/core/LinkText";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { Row } from "@/web/components/core/Row";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import type { FrontendServiceMovement } from "@/web/data/service/frontend-service-movement";
import { useMemo } from "preact/hooks";
import { Column } from "@/web/components/core/Column";
import { useTerminology } from "@/web/hooks/use-terminology";
import {
  getTailwindUnitsPx,
  getTextBoxHeightPx,
} from "@/web/components/core/TextBoxTrim";
import { useNow } from "@/web/hooks/use-now";
import { ServiceDelayText } from "@/web/components/service-times/ServiceDelayText";
import { ServiceTimesText } from "@/web/components/service-times/ServiceTimesText";
import clsx from "clsx";
import {
  COLLAPSE_BUTTON_HEIGHT_PX,
  ServiceDiagramCollapseButton,
} from "@/web/components/pages/service/ServiceDiagramCollapseButton";
import { Fragment, type JSX } from "preact";

type ServiceDiagramServicingMovementProps = {
  class?: string;
  movement: FrontendServiceMovement;
  isCancelled: boolean;
  onCollapse?: () => void;
};

export const Y_MARK_POSITION = getTextBoxHeightPx("text-md") / 2;
export const Y_MARK_POSITION_WITH_COLLAPSE_BUTTON =
  Y_MARK_POSITION + COLLAPSE_BUTTON_HEIGHT_PX + getTailwindUnitsPx(8);

export function ServiceDiagramServicingMovement(
  props: ServiceDiagramServicingMovementProps,
) {
  const { foda } = useFoundationalData();
  const { formatPosition } = useTerminology();
  const { currentMinute } = useNow();

  const stopData = foda.stops.require(props.movement.stopId);
  const url = CorequeryUrls.stop(stopData.urlPath);

  const positionStr = useMemo(() => {
    if (props.movement.position == null) return null;

    const position = foda.stops
      .require(props.movement.stopId)
      .positions.require(props.movement.position.id);

    const suffix = props.movement.position.confidence === "low" ? "?" : "";

    return `${formatPosition(position.name)}${suffix}`;
  }, [foda, formatPosition, props.movement]);

  const typeStr = useMemo(() => {
    if (props.movement.type !== "regular") return null;
    if (!props.movement.picksUp) return "Drop off only";
    if (!props.movement.dropsOff) return "Pick up only";

    return null;
  }, [props.movement]);

  const formattedTimes = useMemo(
    () =>
      props.movement.getFormattedTimes(
        props.isCancelled,
        currentMinute,
        foda.formatTimezone,
      ),
    [currentMinute, foda.formatTimezone, props.movement, props.isCancelled],
  );

  const infoRow = [
    formattedTimes.delay != null && (
      <ServiceDelayText
        key="delay"
        delay={formattedTimes.delay}
        showAsterisk={formattedTimes.showAsterisk}
      />
    ),
    positionStr != null && (
      <TextBlock
        key="position"
        class="shrink min-w-0"
        style="departure-info"
        oneLine
      >
        {positionStr}
      </TextBlock>
    ),
    typeStr != null && (
      <TextBlock
        key="type"
        class="shrink min-w-0"
        style="departure-info"
        oneLine
      >
        {typeStr}
      </TextBlock>
    ),
  ].filter((x): x is JSX.Element => Boolean(x));

  return (
    <Column class={clsx(props.class, "gap-8")}>
      {props.onCollapse != null && (
        <ServiceDiagramCollapseButton
          class="self-start"
          onClick={props.onCollapse}
        />
      )}
      <Column class="gap-3 min-w-0">
        <Row
          class={clsx({
            "pr-2": formattedTimes.showLiveIcon,
          })}
        >
          <TextBlock style="strong" class="shrink min-w-0" oneLine>
            <LinkText href={url} style="subtle">
              {stopData.name}
            </LinkText>
          </TextBlock>
          <TextBlock class="bullet-margin">&bull;</TextBlock>
          <ServiceTimesText
            style="service-page"
            times={formattedTimes}
            dynamicColor={null}
          />
        </Row>
        {infoRow.length > 0 && (
          <Row>
            {infoRow.map((x, i) => (
              <Fragment key={i}>
                {i !== 0 && (
                  <TextBlock class="bullet-margin" style="departure-info">
                    &bull;
                  </TextBlock>
                )}
                {x}
              </Fragment>
            ))}
          </Row>
        )}
      </Column>
    </Column>
  );
}
