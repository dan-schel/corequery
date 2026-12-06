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
        "grid-cols-[minmax(0,1fr)] rounded-sm bg-bg-raised border border-soft-border overflow-x-auto",
        {
          "mt-8": props.previousElementType !== "nothing",
        },
      )}
    >
      {
        // Using px-4 py-5 because it looks better. I suspect the negative
        // margin I apply to simulate text-box-trim is calculated great for Mona
        // Sans, but not for the monospace font.
      }
      <TextBlock as="pre" style="code" class="w-max px-4 py-5">
        {props.data.text}
      </TextBlock>
    </Grid>
  );
}
