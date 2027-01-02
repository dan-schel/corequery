import { Column } from "@/web/components/core/Column";
import { Page } from "@/web/components/page/Page";
import { useSimpleHeaders } from "@/web/components/page/header/use-simple-headers";
import { useRoute } from "preact-iso";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { NotFoundPage } from "@/web/components/NotFoundPage";
import { useTerminology } from "@/web/hooks/use-terminology";
import { DiagramSection } from "@/web/components/pages/line/DiagramSection";
import { useMemo } from "preact/hooks";
import type { FodaLine } from "@/web/data/foundational-data/foda-line-collection";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import z from "zod";

const routeSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
});

export default function Line() {
  const rawRoute = useRoute();
  const route = routeSchema.safeParse(rawRoute);

  if (!route.success) {
    // Maybe in a newer version of the frontend, these params would be valid?
    return <NotFoundPage afterConfirming="frontend-version" />;
  }

  return <LinePageWithValidRoute route={route.data} />;
}

type LinePageWithValidRouteProps = {
  route: z.infer<typeof routeSchema>;
};

function LinePageWithValidRoute(props: LinePageWithValidRouteProps) {
  const { foda } = useFoundationalData();
  const urlPath = props.route.params.id;

  const line = useMemo(
    () => foda.lines.getByUrlPath(urlPath),
    [foda.lines, urlPath],
  );

  if (line == null) {
    return <NotFoundPage afterConfirming="foundational-data-version" />;
  }

  return <LinePageContent key={line.id} line={line} />;
}

type LinePageContentProps = {
  line: FodaLine;
};

function LinePageContent(props: LinePageContentProps) {
  const { formatLine } = useTerminology();

  return (
    <Page
      {...useSimpleHeaders({
        title: formatLine(props.line.name),
        back: {
          href: CorequeryUrls.home,
          text: "Home",
        },
      })}
    >
      <Column class="px-4 py-8 gap-8">
        {props.line.diagram.entries.length > 0 && (
          <DiagramSection diagram={props.line.diagram} />
        )}
      </Column>
    </Page>
  );
}
