import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("URL detector web app", () => {
  it("renders the analyzer preview with its sample verdict and navigation", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Check a link before you open it" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Paste link" })).toBeInTheDocument();
    expect(screen.getByText("https://paypa1-support.example/login")).toBeInTheDocument();
    expect(screen.getByText("Critical")).toBeInTheDocument();
    expect(screen.queryByText(/Data & Feature Extractor/)).not.toBeInTheDocument();
    expect(screen.queryByText("ML model signal")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Detection Method/ })).toHaveAttribute("href", "/methodology");
  });

  it("keeps feature-extractor and model panels off the methodology page", () => {
    render(
      <MemoryRouter initialEntries={["/methodology"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.queryByText(/Data & Feature Extractor/)).not.toBeInTheDocument();
    expect(screen.queryByText("Explainable ML baseline")).not.toBeInTheDocument();
  });
});
