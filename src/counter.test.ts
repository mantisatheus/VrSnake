import { fireEvent, getByRole } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import { setupCounter } from "./counter.ts";

describe("setupCounter", () => {
  it("starts at zero and increments when clicked", () => {
    document.body.innerHTML = '<button type="button"></button>';
    const button = getByRole(document.body, "button") as HTMLButtonElement;

    setupCounter(button);

    expect(button.textContent).toBe("Count is 0");
    fireEvent.click(button);
    expect(button.textContent).toBe("Count is 1");
  });
});
