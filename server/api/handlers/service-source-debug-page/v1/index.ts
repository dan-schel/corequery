import type { SERVICE_SOURCE_DEBUG_PAGE_V1 } from "@/shared/apis/index.js";
import type {
  ApiContext,
  ServerArgsOf,
  ServerResultOf,
} from "@/server/api/types.js";

export function handle<CustomContextType>(
  ctx: ApiContext<CustomContextType>,
  args: ServerArgsOf<typeof SERVICE_SOURCE_DEBUG_PAGE_V1>,
): Promise<ServerResultOf<typeof SERVICE_SOURCE_DEBUG_PAGE_V1>> {
  return Promise.resolve({
    dynamicPage: ctx.app.services.getDebugPage(args.sourceId, args.systemPath),
  });
}
