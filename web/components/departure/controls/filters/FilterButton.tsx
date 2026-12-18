import clsx from "clsx";
import { AccentButtonHousing } from "@/web/components/button/housings/AccentButtonHousing";
import { DefaultButtonHousing } from "@/web/components/button/housings/DefaultButtonHousing";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Grid } from "@/web/components/core/Grid";

const styles = {
  regular: {
    textStyle: "small",
    containerStyle: "px-2 h-6",
  },
  large: {
    textStyle: "large",
    containerStyle: "px-3 h-8 min-w-8",
  },
} as const;

type FilterButtonProps = {
  class?: string;
  text: string;
  active: boolean;
  onClick: () => void;
  style: keyof typeof styles;
};

export function FilterButton(props: FilterButtonProps) {
  const Housing = props.active ? AccentButtonHousing : DefaultButtonHousing;
  const style = styles[props.style ?? "regular"];

  return (
    <Housing class={clsx(props.class)} onClick={props.onClick} rounding="lg">
      <Grid class={clsx("items-center justify-center", style.containerStyle)}>
        <TextBlock style={style.textStyle}>{props.text}</TextBlock>
      </Grid>
    </Housing>
  );
}
