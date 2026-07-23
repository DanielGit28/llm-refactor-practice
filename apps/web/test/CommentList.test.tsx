import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CommentList } from "../src/components/CommentList";

describe("CommentList", () => {
  it("renders a single comment's text", () => {
    render(
      <CommentList
        comments={[
          { id: "c1", authorId: "u1", body: "Nice work on this release!", createdAt: new Date().toISOString() }
        ]}
      />
    );

    expect(screen.getByText("Nice work on this release!")).toBeInTheDocument();
  });

  it("renders multiple comments in order", () => {
    render(
      <CommentList
        comments={[
          { id: "c1", authorId: "u1", body: "First comment", createdAt: new Date().toISOString() },
          { id: "c2", authorId: "u2", body: "Second comment", createdAt: new Date().toISOString() }
        ]}
      />
    );

    expect(screen.getByText("First comment")).toBeInTheDocument();
    expect(screen.getByText("Second comment")).toBeInTheDocument();
  });

  it("renders an empty list without error", () => {
    render(<CommentList comments={[]} />);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});
