import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InputGroup } from "./input-group";

describe("InputGroup", () => {
  it("renders leading and trailing content", () => {
    render(
      <InputGroup
        leading={<span data-testid="leading">@</span>}
        trailing={<span>domain</span>}
        placeholder="Handle"
      />,
    );

    expect(screen.getByTestId("leading")).toBeInTheDocument();
    expect(screen.getByText("domain")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Handle")).toHaveClass("bg-transparent");
  });

  it("forwards refs to the input", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<InputGroup ref={ref} placeholder="Search" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });
});
