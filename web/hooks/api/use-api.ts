import type { ApiClient } from "@/web/hooks/api/types";

export type CallApiOptions = {
  timeout?: number | null;
  retryIntervalsMs?: number[];
  debugDelay?: number;
  debugError?: boolean;
};

export function useApi() {
  return { callApi };
}

async function callApi<Args, Result>(
  api: ApiClient<Args, Result>,

  // NoInfer ensures that the types are inferred purely from the `api` type.
  args: NoInfer<Args>,

  options: CallApiOptions = {},
): Promise<Result> {
  const { timeout, debugDelay, debugError } = options;

  // If timeout was set, they probably don't want us retrying, and therefore
  // exceeding the timeout!
  const defaultRetryIntervalsMs = timeout == null ? [500, 2000] : [];
  const retryIntervalsMs = options.retryIntervalsMs ?? defaultRetryIntervalsMs;

  if (debugDelay != null) {
    await new Promise((resolve) => setTimeout(resolve, debugDelay));
  }
  if (debugError ?? false) {
    throw new Error("Simulated API error");
  }

  const requestBody = JSON.stringify(args);

  let res: Response;
  let retryIndex = 0;

  while (true) {
    const signal = timeout != null ? AbortSignal.timeout(timeout) : undefined;

    try {
      res = await fetch(`/api${api.path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: requestBody,
        signal,
      });

      // If we didn't throw, then we're done!
      break;
    } catch (error) {
      if (retryIndex >= retryIntervalsMs.length) throw error;

      const interval = retryIntervalsMs[retryIndex];
      retryIndex++;

      await new Promise((resolve) => setTimeout(resolve, interval));
    }
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error ${res.status} calling /api${api.path}: ${text}`);
  }

  return api.resultSchema.parse(await res.json());
}
