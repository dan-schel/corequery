import clsx from "clsx";
import type {
  DynamicPageFieldTableData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { Grid } from "@/web/components/core/Grid";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Fragment } from "preact/jsx-runtime";
import { DynamicPageFieldValue } from "@/web/components/dynamic-page/DynamicPageFieldValue";
import { Row } from "@/web/components/core/Row";
import { useDynamicPageSystem } from "@/web/components/dynamic-page/use-dynamic-page-system";
import { Button } from "@/web/components/button/Button";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";
import { MingcuteLink2Line } from "@/web/components/icons/MingcuteLink2Line";

type DynamicPageFieldTableProps = {
  class?: string;
  data: DynamicPageFieldTableData;
  previousElementType: PreviousElementType;
};

export function DynamicPageFieldTable(props: DynamicPageFieldTableProps) {
  const { createHref } = useDynamicPageSystem();

  return (
    <Grid
      class={clsx(props.class, "grid-cols-[auto_1fr] gap-4 min-w-0", {
        "mt-8": props.previousElementType !== "nothing",
      })}
    >
      {props.data.fields.map((field, i) => (
        <Fragment key={i}>
          <TextBlock style="weak" class="">
            {field.key}
            {field.key}
            {field.key}
          </TextBlock>
          <Row class="gap-2" yAlign="center">
            <DynamicPageFieldValue
              value={field.value}
              style={field.valueStyle}
              class="shrink"
            />
            {field.systemPath != null && (
              <VerticalBleed heightRem={getTextBoxHeightRem("text-md")}>
                <Button
                  layout="tiny"
                  icon={MingcuteLink2Line}
                  href={createHref(field.systemPath)}
                />
              </VerticalBleed>
            )}
          </Row>
        </Fragment>
      ))}
    </Grid>
  );
}
