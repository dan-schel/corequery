import "temporal-polyfill/global";
import { describe, expect, it, vi } from "vitest";
import { Departure } from "@/server/data/service/departure.js";
import { Service } from "@/server/data/service/service.js";
import type { ServiceMovement } from "@/server/data/service/service-movement.js";
import { ServiceRepository } from "@/server/data/service/service-repository.js";

const time = Temporal.Instant.from("2026-01-01T00:00:00Z");

describe("Departure", () => {
  describe("#getVehicleMovementsOfInterest", () => {
    it("starts at the departure, preserves passing movements, and ignores earlier stops", async () => {
      const service = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time },
          { stopId: 2, isServicing: true, time }, // <-- movementIndex is 1
          { stopId: 1, isServicing: false, time },
          { stopId: 1, isServicing: true, time },
          { stopId: 4, isServicing: true, time },
        ],
      });

      const { repository } = createRepository([service]);

      const result = await new Departure({
        service,
        movementIndex: 1,
      }).getVehicleMovementsOfInterest(repository);

      expectStoppingPattern(result, [
        { stopId: 2, isServicing: true },
        { stopId: 1, isServicing: false },
        { stopId: 1, isServicing: true },
        { stopId: 4, isServicing: true },
      ]);
    });

    it('doesn\'t even consider the full service "interesting" if it duplicates a stop', async () => {
      const service = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time }, // <-- movementIndex is 0
          { stopId: 2, isServicing: true, time },
          { stopId: 3, isServicing: false, time },
          { stopId: 4, isServicing: true, time },
          { stopId: 1, isServicing: true, time },
          { stopId: 5, isServicing: true, time },
        ],
      });

      const { repository } = createRepository([service]);

      const result = await new Departure({
        service,
        movementIndex: 0,
      }).getVehicleMovementsOfInterest(repository);

      expectStoppingPattern(result, [
        { stopId: 1, isServicing: true },
        { stopId: 2, isServicing: true },
        { stopId: 3, isServicing: false },
        { stopId: 4, isServicing: true },
      ]);
    });

    it("follows multiple connections without duplicating their shared stops", async () => {
      const a = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time }, // <-- movementIndex is 0
          { stopId: 2, isServicing: true, time },
        ],
        nextServiceOfEntireVehicleId: "b",
      });

      const b = Service.simple({
        lineIds: [1],
        id: "b",
        stops: [
          { stopId: 2, isServicing: true, time },
          { stopId: 3, isServicing: true, time },
        ],
        nextServiceOfEntireVehicleId: "c",
      });

      const c = Service.simple({
        lineIds: [1],
        id: "c",
        stops: [
          { stopId: 3, isServicing: true, time },
          { stopId: 4, isServicing: true, time },
        ],
      });

      const { repository, getService } = createRepository([a, b, c]);

      const result = await new Departure({
        service: a,
        movementIndex: 0,
      }).getVehicleMovementsOfInterest(repository);

      expectStoppingPattern(result, [
        { stopId: 1, isServicing: true },
        { stopId: 2, isServicing: true },
        { stopId: 3, isServicing: true },
        { stopId: 4, isServicing: true },
      ]);

      expect(getService.mock.calls).toEqual([["b"], ["c"]]);
    });

    it("stops at a previously serviced stop across connections", async () => {
      const a = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time }, // <-- movementIndex is 0
          { stopId: 2, isServicing: true, time },
        ],
        nextServiceOfEntireVehicleId: "b",
      });

      const b = Service.simple({
        lineIds: [1],
        id: "b",
        stops: [
          { stopId: 2, isServicing: true, time },
          { stopId: 4, isServicing: true, time },
        ],
        nextServiceOfEntireVehicleId: "c",
      });

      const c = Service.simple({
        lineIds: [1],
        id: "c",
        stops: [
          { stopId: 4, isServicing: true, time },
          { stopId: 1, isServicing: true, time },
          { stopId: 5, isServicing: true, time },
        ],
      });

      const { repository } = createRepository([a, b, c]);

      const result = await new Departure({
        service: a,
        movementIndex: 0,
      }).getVehicleMovementsOfInterest(repository);

      expectStoppingPattern(result, [
        { stopId: 1, isServicing: true },
        { stopId: 2, isServicing: true },
        { stopId: 4, isServicing: true },
      ]);
    });

    it("trims passing movements immediately before a repeated stop", async () => {
      const service = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time }, // <-- movementIndex is 0
          { stopId: 3, isServicing: false, time },
          { stopId: 2, isServicing: true, time },
          { stopId: 4, isServicing: false, time },
          { stopId: 5, isServicing: false, time },
          { stopId: 1, isServicing: true, time },
        ],
      });

      const { repository } = createRepository([service]);

      const result = await new Departure({
        service,
        movementIndex: 0,
      }).getVehicleMovementsOfInterest(repository);

      expectStoppingPattern(result, [
        { stopId: 1, isServicing: true },
        { stopId: 3, isServicing: false },
        { stopId: 2, isServicing: true },
      ]);
    });

    it("stops at the connection limit without looking up another service", async () => {
      const a = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time }, // <-- movementIndex is 0
          { stopId: 2, isServicing: true, time },
        ],
        nextServiceOfEntireVehicleId: "b",
      });

      const b = Service.simple({
        lineIds: [1],
        id: "b",
        stops: [
          { stopId: 2, isServicing: true, time },
          { stopId: 3, isServicing: true, time },
        ],
        nextServiceOfEntireVehicleId: "c",
      });

      const { repository, getService } = createRepository([a, b]);

      const start = new Departure({ service: a, movementIndex: 0 });

      expectStoppingPattern(
        await start.getVehicleMovementsOfInterest(repository, {
          maxConnectionsToFollow: 0,
        }),
        [
          { stopId: 1, isServicing: true },
          { stopId: 2, isServicing: true },
        ],
      );

      expect(getService).not.toHaveBeenCalled();

      expectStoppingPattern(
        await start.getVehicleMovementsOfInterest(repository, {
          maxConnectionsToFollow: 1,
        }),
        [
          { stopId: 1, isServicing: true },
          { stopId: 2, isServicing: true },
          { stopId: 3, isServicing: true },
        ],
      );

      expect(getService.mock.calls).toEqual([["b"]]);
    });
  });

  it("always includes the next movement (if available), even if it's the same stop again", async () => {
    const a = Service.simple({
      lineIds: [1],
      id: "a",
      stops: [
        { stopId: 1, isServicing: true, time },
        { stopId: 2, isServicing: true, time }, // <-- movementIndex is 1
        { stopId: 2, isServicing: true, time },
        { stopId: 3, isServicing: true, time },
      ],
    });

    const b = Service.simple({
      lineIds: [1],
      id: "a",
      stops: [
        { stopId: 1, isServicing: true, time }, // <-- movementIndex is 0
        { stopId: 2, isServicing: false, time },
        { stopId: 1, isServicing: true, time },
        { stopId: 3, isServicing: true, time },
      ],
    });

    const c = Service.simple({
      lineIds: [1],
      id: "c",
      stops: [
        { stopId: 1, isServicing: true, time },
        { stopId: 2, isServicing: true, time }, // <-- movementIndex is 1
        { stopId: 2, isServicing: true, time },
        { stopId: 2, isServicing: true, time },
        { stopId: 3, isServicing: true, time }, // <-- movementIndex is later 4
      ],
      nextServiceOfEntireVehicleId: "d",
    });

    const d = Service.simple({
      lineIds: [1],
      id: "d",
      stops: [
        { stopId: 3, isServicing: true, time },
        { stopId: 3, isServicing: true, time },
        { stopId: 3, isServicing: true, time },
      ],
    });

    const { repository } = createRepository([a, b, c, d]);

    const resultA = await new Departure({
      service: a,
      movementIndex: 1,
    }).getVehicleMovementsOfInterest(repository);

    const resultB = await new Departure({
      service: b,
      movementIndex: 0,
    }).getVehicleMovementsOfInterest(repository);

    const resultC = await new Departure({
      service: c,
      movementIndex: 1,
    }).getVehicleMovementsOfInterest(repository);

    const resultD = await new Departure({
      service: c,
      movementIndex: 4,
    }).getVehicleMovementsOfInterest(repository);

    // This is admittedly a strange case that I can't see ever happening in
    // real life. The train's next stop is... here again?? Idk, maybe the
    // train moved into a siding and then comes back out, and they allow
    // passengers to stay on in the meantime or something.
    //
    // Regardless, if we trimmed the next stop, the frontend will think this
    // is an arrival, even though it isn't!
    //
    // This case is kinda similar to the "arrival which continues" situation
    // at Flinders Street, where a terminating train forms a new service, and
    // we don't want to show the terminating service as an "arrival". We just
    // show the next service, even when the "no arrivals" filter is disabled.
    //
    // Similarly, if the trains next stop is here again, showing "Arrival"
    // would be misleading. We want to show where the train goes next!
    expectStoppingPattern(resultA, [
      { stopId: 2, isServicing: true },
      { stopId: 2, isServicing: true },
    ]);

    expectStoppingPattern(resultB, [
      { stopId: 1, isServicing: true },
      { stopId: 2, isServicing: false },
      { stopId: 1, isServicing: true },
    ]);

    expectStoppingPattern(resultC, [
      { stopId: 2, isServicing: true },
      { stopId: 2, isServicing: true },
    ]);

    expectStoppingPattern(resultD, [
      { stopId: 3, isServicing: true },
      { stopId: 3, isServicing: true },
    ]);
  });
});

function createRepository(services: Service[]) {
  // Mocked so we can test that the `maxConnectionsToFollow` arg is respected.
  const getService = vi.fn((id: string) => {
    const result = services.find((s) => s.intrasourceId === id) ?? null;
    return Promise.resolve(result);
  });

  const serviceSource = {
    sourceId: "test",
    name: "Test",
    debugPageSystemPath: null,

    getService,
    getDeparturesIterator: () => {
      throw new Error("Unexpected departures lookup.");
    },
    getDebugPageSystem: () => {
      throw new Error("Unexpected debug page lookup.");
    },
  };

  const repository = new ServiceRepository([serviceSource]);

  return { repository, getService };
}

function expectStoppingPattern(
  movements: ServiceMovement[],
  expected: { stopId: number; isServicing: boolean }[],
) {
  const actual = movements.map((x) => ({
    stopId: x.stopId,
    isServicing: x.isServicing,
  }));

  expect(actual).toEqual(expected);
}
