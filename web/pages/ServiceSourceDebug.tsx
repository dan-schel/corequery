import { TextBlock } from "@/web/components/core/TextBlock";
import { Column } from "@/web/components/core/Column";
import { Page } from "@/web/components/page/Page";
import { useSimpleHeaders } from "@/web/components/page/header/use-simple-headers";
import { useRoute } from "preact-iso";
import { useFodaSyncedQuery } from "@/web/hooks/api/use-foda-synced-query";
import { SERVICE_SOURCE_DEBUG_PAGE_V1 } from "@/shared/apis";
import { LoadingSpinner } from "@/web/components/LoadingSpinner";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import type { ClientFodaSyncedResultOf } from "@/web/hooks/api/types";
import { NotFoundPage } from "@/web/components/NotFoundPage";
import { DynamicPage } from "@/web/components/dynamic-page/DynamicPage";
import { useCallback } from "preact/hooks";
import z from "zod";

const routeSchema = z.object({
  params: z.object({
    sourceId: z.string(),
    systemPath: z.string(),
  }),
});

export default function ServiceSourceDebug() {
  const rawRoute = useRoute();
  const route = routeSchema.safeParse(rawRoute);

  if (!route.success) {
    return <ServiceSourceDebugNotFoundPage />;
  }

  return <ServiceSourceDebugPageWithValidRoute route={route.data} />;
}

type ServiceSourceDebugPageWithValidRouteProps = {
  route: z.infer<typeof routeSchema>;
};

function ServiceSourceDebugPageWithValidRoute(
  props: ServiceSourceDebugPageWithValidRouteProps,
) {
  const { sourceId, systemPath } = props.route.params;

  const { data, loading, error } = useFodaSyncedQuery(
    SERVICE_SOURCE_DEBUG_PAGE_V1,
    {
      sourceId,
      systemPath,
    },
  );

  if (loading) {
    return <ServiceSourceDebugLoadingPage />;
  } else if (error != null || data == null) {
    return <ServiceSourceDebugErrorPage />;
  } else if (data.dynamicPage == null) {
    return <ServiceSourceDebugNotFoundPage />;
  } else {
    return (
      <ServiceSourceDebugPageContent
        key={`${sourceId}/${systemPath}`}
        sourceId={sourceId}
        dynamicPage={data.dynamicPage}
      />
    );
  }
}

type ServicePageContentProps = {
  sourceId: string;
  dynamicPage: NonNullable<
    ClientFodaSyncedResultOf<typeof SERVICE_SOURCE_DEBUG_PAGE_V1>["dynamicPage"]
  >;
};

function ServiceSourceDebugPageContent(props: ServicePageContentProps) {
  const createHref = useCallback(
    (systemPath: string) =>
      CorequeryUrls.serviceSourceDebug(props.sourceId, systemPath),
    [props.sourceId],
  );

  return <DynamicPage data={props.dynamicPage} createHref={createHref} />;
}

function ServiceSourceDebugLoadingPage() {
  // TODO: Use something prettier!
  return (
    <Page
      {...useSimpleHeaders({
        title: `Loading...`,
        back: {
          href: CorequeryUrls.home,
          text: "Home",
        },
      })}
    >
      <Column xAlign="center" yAlign="center">
        <LoadingSpinner />
      </Column>
    </Page>
  );
}

function ServiceSourceDebugErrorPage() {
  // TODO: Use something prettier!
  // TODO: Add a retry button that calls `refetch`.
  return (
    <Page
      {...useSimpleHeaders({
        title: `Error`,
        back: {
          href: CorequeryUrls.home,
          text: "Home",
        },
      })}
    >
      <Column class="px-4 py-8">
        <TextBlock>An error occurred while loading this page.</TextBlock>
      </Column>
    </Page>
  );
}

function ServiceSourceDebugNotFoundPage() {
  // We show this "Not Found" page because we called the service source debug
  // page API, and it returned null back. Using `afterConfirming="nothing"` is
  // appropriate no amount of updating the frontend version or FODA version will
  // change that the server doesn't have anything for this system path.
  return <NotFoundPage afterConfirming="nothing" />;
}
