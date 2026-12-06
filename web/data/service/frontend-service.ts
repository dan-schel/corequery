import type { SERVICE_V0 } from "@/shared/apis";
import type { TextColor } from "@/web/components/core/ColoredText";
import { FrontendServiceMovement } from "@/web/data/service/frontend-service-movement";
import type { ClientFodaSyncedResultOf } from "@/web/hooks/api/types";

export type ServiceFromApi = NonNullable<
  ClientFodaSyncedResultOf<typeof SERVICE_V0>["service"]
>;

type FrontendServiceFields = {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly lineIds: readonly number[];
  readonly primaryDestinationText: string;
  readonly color: TextColor | null;

  readonly isCancelled: boolean;

  readonly movements: readonly FrontendServiceMovement[];

  readonly debugPageSystemPath: string | null;
};

export class FrontendService {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly lineIds: readonly number[];
  readonly primaryDestinationText: string;
  readonly color: TextColor | null;

  readonly isCancelled: boolean;

  readonly movements: readonly FrontendServiceMovement[];

  readonly debugPageSystemPath: string | null;

  constructor(fields: FrontendServiceFields) {
    this.sourceId = fields.sourceId;
    this.intrasourceId = fields.intrasourceId;

    this.lineIds = fields.lineIds;
    this.primaryDestinationText = fields.primaryDestinationText;
    this.color = fields.color;

    this.isCancelled = fields.isCancelled;

    this.movements = fields.movements;

    this.debugPageSystemPath = fields.debugPageSystemPath;
  }

  static wrap(service: ServiceFromApi) {
    return new FrontendService({
      sourceId: service.sourceId,
      intrasourceId: service.intrasourceId,

      lineIds: service.lineIds,
      primaryDestinationText: service.primaryDestinationText,
      color: service.color,

      isCancelled: service.isCancelled,

      movements: FrontendServiceMovement.wrapAll(service.movements),

      debugPageSystemPath: service.debugPageSystemPath,
    });
  }
}
