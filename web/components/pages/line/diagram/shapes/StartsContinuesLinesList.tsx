import clsx from "clsx";
import { TextBlock } from "@/web/components/core/TextBlock";
import { itsOk } from "@dan-schel/js-utils";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { LinkText } from "@/web/components/core/LinkText";
import { useMemo } from "preact/hooks";
import { Fragment } from "preact";
import type { FoundationalData } from "@/web/data/foundational-data";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { useTerminology } from "@/web/hooks/use-terminology";

// This is basically a clone of <LinesList>, with some prefix text, "or" instead
// of "and", and "... line train" instead of "... lines".

type StartsContinuesLinesListProps = {
  class?: string;
  lineIds: readonly number[];
};

export function StartsContinuesLinesList(props: StartsContinuesLinesListProps) {
  if (props.lineIds.length === 0) return null;

  return (
    <TextBlock class={clsx(props.class)} style="skipped-stop">
      Starts/continues as a <Content lineIds={props.lineIds} />
    </TextBlock>
  );
}

function Content({ lineIds }: { lineIds: readonly number[] }) {
  const { foda } = useFoundationalData();
  const { singularServiceTerm } = useTerminology();

  const lineNames = <LineNames lineIds={lineIds} />;

  return {
    line: (
      <>
        {lineNames} line {singularServiceTerm}
      </>
    ),
    route: (
      <>
        Route {lineNames} {singularServiceTerm}
      </>
    ),
  }[foda.terminology.line];
}

function LineNames({ lineIds }: { lineIds: readonly number[] }) {
  const { foda } = useFoundationalData();

  const lineData = useMemo(() => {
    return lineIds
      .map((x) => extractLineData(x, foda))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [lineIds, foda]);

  if (lineData.length === 1) {
    return <LineName data={itsOk(lineData[0])} />;
  } else if (lineData.length === 2) {
    return (
      <>
        <LineName data={itsOk(lineData[0])} /> or{" "}
        <LineName data={itsOk(lineData[1])} />
      </>
    );
  } else {
    return (
      <>
        {lineData.slice(0, -1).map((x, i) => (
          <Fragment key={i}>
            <LineName data={itsOk(x)} />,{" "}
          </Fragment>
        ))}
        {" or "}
        <LineName data={itsOk(lineData[lineData.length - 1])} />
      </>
    );
  }
}

function LineName({ data }: { data: ReturnType<typeof extractLineData> }) {
  return (
    <LinkText href={data.href} style="strong-subtle" dynamicColor={data.color}>
      {data.name}
    </LinkText>
  );
}

function extractLineData(lineId: number, foda: FoundationalData) {
  const line = foda.lines.require(lineId);

  return {
    name: line.name,
    href: CorequeryUrls.line(line.urlPath),
    color: line.color,
  };
}
