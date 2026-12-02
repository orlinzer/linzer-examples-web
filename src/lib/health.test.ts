import { describe, expect, it } from "vitest";
import { getHealthStatus } from "./health";

describe("getHealthStatus", () => {
  it("returns ok status for the default service", () => {
    expect(getHealthStatus()).toEqual({
      status: "ok",
      service: "linzer-examples-web",
    });
  });

  it("supports a custom service name", () => {
    expect(getHealthStatus("custom-web")).toEqual({
      status: "ok",
      service: "custom-web",
    });
  });
});
