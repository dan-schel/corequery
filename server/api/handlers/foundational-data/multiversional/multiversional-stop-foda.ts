import type { JsonSerializable } from "@/server/api/handlers/foundational-data/multiversional/json-serializable.js";
import type { Stop } from "@/server/data/stop/stop.js";
import type { stopFodaSchema as stopFodaV1Schema } from "@/shared/apis/foundational-data/v1/foundational-data.js";
import type z from "zod";

export class MultiversionalStopFoda {
  constructor(
    readonly obj: ReturnType<typeof MultiversionalStopFoda._buildObj>,
  ) {}

  static build<CustomContextType>(stop: Stop<CustomContextType>) {
    return new MultiversionalStopFoda(MultiversionalStopFoda._buildObj(stop));
  }

  private static _buildObj<CustomContextType>(stop: Stop<CustomContextType>) {
    return {
      id: stop.id,
      name: stop.name,
      urlPath: stop.urlPath,
      canonicalLinesServingStop: stop.canonicalLinesServingStop,
      positions: stop.positions.map((position) => ({
        id: position.id,
        name: position.name,
      })),
      location:
        stop.location != null
          ? {
              latitude: stop.location.latitude,
              longitude: stop.location.longitude,
            }
          : null,
      defaultDepartureFeeds: stop.defaultDepartureFeeds.map((feed) => ({
        name: feed.name,
        desiredCount: feed.desiredCount,
        filterExpression: feed.filter.asString(),
      })),
      departureFilters: {
        lines: stop.departureFilters.lines,
        linesForceSingleList: stop.departureFilters.linesForceSingleList,
        positions: stop.departureFilters.positions,
        positionsForceSingleList:
          stop.departureFilters.positionsForceSingleList,
        showPositionsUnreliableWarning:
          stop.departureFilters.showPositionsUnreliableWarning,
        customGroups: stop.departureFilters.customGroups.map((group) => ({
          key: group.key,
          name: group.name,
          sortOrder: group.sortOrder,
          items: group.items.map((item) => ({
            name: item.name,
            nameWithinGroup: item.nameWithinGroup,
            value: item.value,
          })),
          forceSingleList: group.forceSingleList,
          buttonStyle: group.buttonStyle,
          infoString: group.infoString,
        })),
      },
    } satisfies JsonSerializable;
  }

  toFodaV1(): z.input<typeof stopFodaV1Schema> {
    return {
      id: this.obj.id,
      name: this.obj.name,
      urlPath: this.obj.urlPath,
      canonicalLinesServingStop: this.obj.canonicalLinesServingStop,
      positions: this.obj.positions,
      location: this.obj.location,
      defaultDepartureFeeds: this.obj.defaultDepartureFeeds,
      departureFilters: this.obj.departureFilters,
    };
  }
}
