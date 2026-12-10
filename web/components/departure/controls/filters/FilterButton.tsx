import clsx from "clsx";
import { AccentButtonHousing } from "@/web/components/button/housings/AccentButtonHousing";
import { DefaultButtonHousing } from "@/web/components/button/housings/DefaultButtonHousing";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Grid } from "@/web/components/core/Grid";

type FilterButtonProps = {
  class?: string;
  text: string;
  active: boolean;
  onClick: () => void;
};

export function FilterButton(props: FilterButtonProps) {
  const Housing = props.active ? AccentButtonHousing : DefaultButtonHousing;

  return (
    <Housing class={clsx(props.class)} onClick={props.onClick} rounding="full">
      <Grid class="px-2 h-6 items-center justify-center">
        <TextBlock style="small">{props.text}</TextBlock>
      </Grid>
    </Housing>
  );
}
