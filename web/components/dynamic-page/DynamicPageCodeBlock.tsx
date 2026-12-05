import clsx from "clsx";
import type {
  DynamicPageCodeBlockData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { Grid } from "@/web/components/core/Grid";
import { TextBlock } from "@/web/components/core/TextBlock";

type DynamicPageCodeBlockProps = {
  class?: string;
  data: DynamicPageCodeBlockData;
  previousElementType: PreviousElementType;
};

export function DynamicPageCodeBlock(props: DynamicPageCodeBlockProps) {
  return (
    <Grid
      class={clsx(
        props.class,
        "min-w-0 p-4 rounded-sm bg-bg-raised border border-soft-border overflow-x-auto",
        {
          "mt-8": props.previousElementType !== "nothing",
        },
      )}
    >
      <TextBlock as="pre" style="code" class="min-w-0">
        {props.data.text}
      </TextBlock>
    </Grid>
  );
}
