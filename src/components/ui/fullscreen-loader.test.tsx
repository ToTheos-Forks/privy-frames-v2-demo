/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen } from "@testing-library/react";

import { FullScreenLoader } from "./fullscreen-loader";

describe("FullScreenLoader", () => {
  it("should render without crashing", () => {
    const { container } = render(<FullScreenLoader />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should render a loader element", () => {
    const { container } = render(<FullScreenLoader />);

    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("should have correct default classes on the wrapper", () => {
    const { container } = render(<FullScreenLoader />);
    const wrapper = container.firstChild as HTMLElement;
    const className = wrapper.getAttribute("class") || "";

    expect(className).toContain("absolute");
    expect(className).toContain("left-0");
    expect(className).toContain("top-0");
    expect(className).toContain("z-10");
    expect(className).toContain("flex");
    expect(className).toContain("h-full");
    expect(className).toContain("w-full");
    expect(className).toContain("animate-fade-in");
    expect(className).toContain("items-center");
    expect(className).toContain("justify-center");
    expect(className).toContain("bg-white");
    expect(className).toContain("bg-opacity-30");
  });

  it("should render an SVG with correct attributes", () => {
    const { container } = render(<FullScreenLoader />);
    const svg = container.querySelector("svg");

    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("xmlns")).toBe("http://www.w3.org/2000/svg");
    expect(svg?.getAttribute("width")).toBe("72px");
    expect(svg?.getAttribute("height")).toBe("72px");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 59 59");
  });

  it("should render two paths inside the SVG", () => {
    const { container } = render(<FullScreenLoader />);
    const paths = container.querySelectorAll("path");

    expect(paths.length).toBe(2);
  });

  it("should have animate-bounce class on first path", () => {
    const { container } = render(<FullScreenLoader />);
    const paths = container.querySelectorAll("path");

    expect(paths[0]?.getAttribute("class")).toContain("animate-bounce");
  });

  it("should have animate-blobby-pulse class on second path", () => {
    const { container } = render(<FullScreenLoader />);
    const paths = container.querySelectorAll("path");

    expect(paths[1]?.getAttribute("class")).toContain("animate-blobby-pulse");
  });
});
