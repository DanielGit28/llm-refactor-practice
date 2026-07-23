import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "../src/components/LoginForm";

describe("LoginForm", () => {
  it("calls onSubmit with the entered email and password", () => {
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "alice@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Password123!" } });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(onSubmit).toHaveBeenCalledWith("alice@example.com", "Password123!");
  });

  it("shows an error message when provided", () => {
    render(<LoginForm onSubmit={() => {}} errorMessage="Invalid email or password" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email or password");
  });

  it("renders no error message by default", () => {
    render(<LoginForm onSubmit={() => {}} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
