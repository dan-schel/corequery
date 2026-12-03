import type {
  ApiClient,
  ClientArgsOf,
  ClientResultOf,
} from "@/web/hooks/api/types";
import { useCallback, useRef, useState } from "preact/hooks";
import { useDeepCompareEffect } from "@/web/hooks/use-deep-compare-effect";
import { useApi, type CallApiOptions } from "@/web/hooks/api/use-api";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";

type FodaSyncedResult = {
  innerResult: unknown;
  foundationalDataHash: string;
};

/** @knipignore */
export type UseFodaSyncedQueryResult<
  T extends ApiClient<unknown, FodaSyncedResult>,
> = ReturnType<typeof useFodaSyncedQuery<ClientArgsOf<T>, ClientResultOf<T>>>;

export function useFodaSyncedQuery<Args, Result extends FodaSyncedResult>(
  api: ApiClient<Args, Result>,

  // NoInfer ensures that the types are inferred purely from the `api` type.
  args: NoInfer<Args>,

  options: CallApiOptions = {},
) {
  const { callApi } = useApi();
  const { foda, forceFodaUpdate } = useFoundationalData();

  const [data, setData] = useState<Result["innerResult"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const latestRequestIdRef = useRef(0);
  const latestValuesRef = useRef({
    callApi,
    api,
    args,
    options,
    fodaHash: foda.hash,
    forceFodaUpdate,
  });
  latestValuesRef.current = {
    callApi,
    api,
    args,
    options,
    fodaHash: foda.hash,
    forceFodaUpdate,
  };

  const startFetch = useCallback(() => {
    const requestId = latestRequestIdRef.current;

    // Using a ref to pass these in, so that the `refetch` function this hook
    // exposes can be stable. (And besides, we wouldn't want foda updates
    // triggering a refetch!)
    const {
      callApi,
      api,
      args,
      options,
      fodaHash: currentFodaHash,
      forceFodaUpdate,
    } = latestValuesRef.current;

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const result = await callApi(api, args, options);
        if (requestId !== latestRequestIdRef.current) return;

        // `foda.hash`/`currentFodaHash` stays constant throughout this
        // function, even as the FODA updates behind the scenes. We'll have to
        // track these changes ourselves.
        let fodaHash = currentFodaHash;

        if (result.foundationalDataHash !== fodaHash) {
          fodaHash = await forceFodaUpdate();
          if (requestId !== latestRequestIdRef.current) return;
        }

        if (result.foundationalDataHash !== fodaHash) {
          // The forced update might receive even newer FODA (with a different
          // hash than what the API result contained), or maybe we're mid-deploy
          // in a horizontally scaled environment, and some requests are going
          // to updated instances with newer FODA, and others not.
          //
          // Either way, this is a known issue, and was traded-off against
          // returning the full FODA object in every FODA-synced API response,
          // and dealing with the versioning cascade that would occur anytime a
          // breaking change occurred in the foundational data.
          //
          // (See docs/foda-synced-queries-adr.md.)
          throw new Error(
            "Foundational data hash still mismatches after forced update.",
          );
        }

        // It should be fine to set the new data straight away.
        //
        // Initially, I had a different implemention in mind, where the FODA
        // would be updated asynchronously after this result came back. In that
        // situation, I'd need to implement some mechanism to return `null` for
        // `data` until I'd seen that the `foda` from `useFoundationalData` now
        // matched the hash from the API result.
        //
        // However, since `forceFodaUpdate` is a promise that I'm awaiting, and
        // it directly calls `setFoda` (the state the provider for
        // `useFoundationalData` hook uses), I can't imagine a world where
        // Preact would render with updated `data` but not updated `foda`.
        setData(result.innerResult);
      } catch (e) {
        if (requestId !== latestRequestIdRef.current) return;

        console.warn(e);
        setError(e);
      } finally {
        if (requestId === latestRequestIdRef.current) setLoading(false);
      }
    }

    void fetchData();
  }, []);

  const refetch = useCallback(() => {
    // Invalidate any in-flight requests (if there are any).
    latestRequestIdRef.current++;

    // Start a new one!
    startFetch();
  }, [startFetch]);

  useDeepCompareEffect(() => {
    startFetch();

    return () => {
      // Invalidate any in-flight requests (if there are any).
      latestRequestIdRef.current++;
    };
  }, [api, args, options, startFetch]);

  return { data, loading, error, refetch };
}
