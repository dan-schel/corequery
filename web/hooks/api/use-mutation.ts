import type { ApiClient } from "@/web/hooks/api/types";
import { useMemo, useState } from "preact/hooks";
import { useApi, type CallApiOptions } from "@/web/hooks/api/use-api";

/** @knipignore */
export function useMutation<Args, Result>(
  api: ApiClient<Args, Result>,
  options: CallApiOptions = {},
) {
  const { callApi } = useApi();
  const [loading, setLoading] = useState(false);

  const mutationOptions = useMemo(
    () => ({
      // `callApi` retries requests by default. For mutations, that's usually
      // not desired.
      retryIntervalsMs: [],

      ...options,
    }),
    [options],
  );

  async function call(args: Args) {
    // Don't catch the error here, let the caller deal with it.
    try {
      setLoading(true);
      return await callApi(api, args, mutationOptions);
    } finally {
      setLoading(false);
    }
  }

  return { call, loading };
}
