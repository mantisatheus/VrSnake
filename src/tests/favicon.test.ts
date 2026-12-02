import faviconSvg from "../../public/favicon.svg?raw";
import { describe, expect, it } from "vitest";

describe("favicon", () => {
  it("contains a crisp-edged pixel snake", () => {
    const document = new DOMParser().parseFromString(
      faviconSvg,
      "image/svg+xml",
    );
    const snake = document.querySelector("#snake");

    expect(document.documentElement.getAttribute("viewBox")).toBe("0 0 16 16");
    expect(snake).not.toBeNull();
    expect(snake?.querySelectorAll("rect").length).toBeGreaterThanOrEqual(7);
    expect(document.documentElement.getAttribute("shape-rendering")).toBe(
      "crispEdges",
    );
  });
});
