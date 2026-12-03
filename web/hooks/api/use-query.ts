import type {
  ApiClient,
  ClientArgsOf,
  ClientResultOf,
} from "@/web/hooks/api/types";
import { useCallback, useRef, useState } from "preact/hooks";
import { useDeepCompareEffect } from "@/web/hooks/use-deep-compare-effect";
import { useApi, type CallApiOptions } from "@/web/hooks/api/use-api";

export type UseQueryResult<T extends ApiClient<unknown, unknown>> = ReturnType<
  typeof useQuery<ClientArgsOf<T>, ClientResultOf<T>>
>;

export function useQuery<Args, Result>(
  api: ApiClient<Args, Result>,

  // NoInfer ensures that the types are inferred purely from the `api` type.
  args: NoInfer<Args>,

  options: CallApiOptions = {},
) {
  const { callApi } = useApi();

  const [data, setData] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const latestRequestIdRef = useRef(0);
  const latestValuesRef = useRef({ callApi, api, args, options });
  latestValuesRef.current = { callApi, api, args, options };

  const startFetch = useCallback(() => {
    const requestId = latestRequestIdRef.current;

    // Using a ref to pass these in, so that the `refetch` function this hook
    // exposes can be stable.
    const { callApi, api, args, options } = latestValuesRef.current;

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const result = await callApi(api, args, options);
        if (requestId !== latestRequestIdRef.current) return;

        setData(result);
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
