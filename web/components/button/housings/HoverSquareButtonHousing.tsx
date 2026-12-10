import {
  HoverButtonHousing,
  type HoverButtonHousingProps,
} from "@/web/components/button/housings/HoverButtonHousing";

type HoverSquareButtonHousingProps = Omit<HoverButtonHousingProps, "rounding">;

export function HoverSquareButtonHousing(props: HoverSquareButtonHousingProps) {
  return <HoverButtonHousing rounding="none" {...props} />;
}
