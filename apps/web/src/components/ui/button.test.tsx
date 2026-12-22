import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "./button";

describe("Button primitive", () => {
  it("renders accessible button text with default type=button", () => {
    render(<Button>Explore campus</Button>);
    const button = screen.getByRole("button", { name: "Explore campus" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "button");
  });

  it("supports rendering as a child element via Slot", () => {
    render(
      <Button asChild>
        <a href="/campus">Open campus</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: "Open campus" });
    expect(link).toHaveAttribute("href", "/campus");
  });
});
