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

    it("includes the departure when the next movement services the same stop", async () => {
      const service = Service.simple({
        lineIds: [1],
        id: "a",
        stops: [
          { stopId: 1, isServicing: true, time },
          { stopId: 2, isServicing: true, time }, // <-- movementIndex is 1
          { stopId: 2, isServicing: true, time },
          { stopId: 3, isServicing: true, time },
        ],
      });

      const { repository } = createRepository([service]);

      const result = await new Departure({
        service,
        movementIndex: 1,
      }).getVehicleMovementsOfInterest(repository);

      expectStoppingPattern(result, [{ stopId: 2, isServicing: true }]);
      expect(result[0]).toBe(service.movements[1]);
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
});

function createRepository(services: Service[]) {
  // Mocked so we can test that the `maxConnectionsToFollow` arg is respected.
  const getService = vi.fn((id: string) => {
    const result = services.find((s) => s.intrasourceId === id) ?? null;
    return Promise.resolve(result);
  });

  const serviceSource = {
    sourceId: "test",
    getService,
    getDeparturesIterator: () => {
      throw new Error("Unexpected departures lookup.");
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
