import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type {
  DynamicPageAccordionData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { useState } from "preact/hooks";
import { HoverSquareButtonHousing } from "@/web/components/button/housings/HoverSquareButtonHousing";
import { TextBlock } from "@/web/components/core/TextBlock";
import { DynamicPageElementList } from "@/web/components/dynamic-page/DynamicPageElementList";
import { MingcuteDownLine } from "@/web/components/icons/MingcuteDownLine";
import { Row } from "@/web/components/core/Row";
import { MingcuteUpLine } from "@/web/components/icons/MingcuteUpLine";
import { DynamicPageFieldValue } from "@/web/components/dynamic-page/DynamicPageFieldValue";

type DynamicPageAccordionProps = {
  class?: string;
  data: DynamicPageAccordionData;
  previousElementType: PreviousElementType;
};

export function DynamicPageAccordion(props: DynamicPageAccordionProps) {
  return (
    <Column
      class={clsx(props.class, {
        "mt-8": props.previousElementType !== "nothing",
      })}
    >
      {props.data.sections.map((section, index) => (
        <AccordionSection
          key={index}
          section={section}
          isFirstSection={index === 0}
        />
      ))}
    </Column>
  );
}

function AccordionSection({
  section,
  isFirstSection,
}: {
  section: DynamicPageAccordionData["sections"][number];
  isFirstSection: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Column
      class={clsx("border-b border-soft-border", {
        "border-t": isFirstSection,
      })}
    >
      <HoverSquareButtonHousing
        class="-mx-4 px-4"
        onClick={() => setOpen((x) => !x)}
      >
        <Row class="py-4 gap-2 min-w-0" yAlign="center">
          <TextBlock style="strong" class="grow shrink-999999 min-w-0" oneLine>
            {section.title}
          </TextBlock>
          {section.value != null && (
            <DynamicPageFieldValue
              class="shrink"
              value={section.value}
              style={section.valueStyle}
            />
          )}
          {open ? (
            <MingcuteUpLine class="text-fg text-icon-md" />
          ) : (
            <MingcuteDownLine class="text-fg text-icon-md" />
          )}
        </Row>
      </HoverSquareButtonHousing>
      {open && (
        <DynamicPageElementList
          class="pt-8 pb-8 border-t border-soft-border"
          data={section.content}
          previousElementType="nothing"
        />
      )}
    </Column>
  );
}
