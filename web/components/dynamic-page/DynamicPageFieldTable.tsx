import clsx from "clsx";
import type {
  DynamicPageFieldTableData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { Grid } from "@/web/components/core/Grid";
import { TextBlock } from "@/web/components/core/TextBlock";
import { useMemo } from "preact/hooks";
import { DynamicPageFieldValue } from "@/web/components/dynamic-page/DynamicPageFieldValue";
import { Row } from "@/web/components/core/Row";
import { useDynamicPageSystem } from "@/web/components/dynamic-page/use-dynamic-page-system";
import { Button } from "@/web/components/button/Button";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";
import { MingcuteLink2Line } from "@/web/components/icons/MingcuteLink2Line";
import { getDynamicPageLinkHref } from "@/web/components/dynamic-page/get-dynamic-page-link-href";

type DynamicPageFieldTableProps = {
  class?: string;
  data: DynamicPageFieldTableData;
  previousElementType: PreviousElementType;
};

export function DynamicPageFieldTable(props: DynamicPageFieldTableProps) {
  return (
    <Grid
      class={clsx(
        props.class,
        "grid-cols-[fit-content(50%)_minmax(0,1fr)] gap-4 min-w-0",
        { "mt-8": props.previousElementType !== "nothing" },
      )}
    >
      {props.data.fields.map((field, i) => (
        <DynamicPageFieldTableRow key={i} field={field} />
      ))}
    </Grid>
  );
}

type DynamicPageFieldTableRowProps = {
  field: DynamicPageFieldTableData["fields"][number];
};

function DynamicPageFieldTableRow(props: DynamicPageFieldTableRowProps) {
  const { createHref } = useDynamicPageSystem();

  const href = useMemo(() => {
    if (props.field.link == null) return null;

    return getDynamicPageLinkHref(props.field.link, createHref);
  }, [props.field.link, createHref]);

  return (
    <>
      <TextBlock style="weak" class="">
        {props.field.key}
      </TextBlock>
      <Row class="gap-2 min-w-0" yAlign="center">
        <DynamicPageFieldValue
          value={props.field.value}
          style={props.field.valueStyle}
          class="shrink min-w-0"
        />
        {href != null && (
          <VerticalBleed heightRem={getTextBoxHeightRem("text-md")}>
            <Button layout="tiny" icon={MingcuteLink2Line} href={href} />
          </VerticalBleed>
        )}
      </Row>
    </>
  );
}
