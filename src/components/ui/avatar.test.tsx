/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen } from "@testing-library/react";

// Mock @/lib/utils
jest.mock("@/lib/utils", () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(" "),
}));

// Mock @radix-ui/react-avatar
jest.mock("@radix-ui/react-avatar", () => ({
  Root: ({
    className,
    "data-slot": dataSlot,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { "data-slot"?: string }) => (
    <div className={className} data-slot={dataSlot} {...props} />
  ),
  Image: ({
    className,
    "data-slot": dataSlot,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { "data-slot"?: string }) => (
    <img className={className} data-slot={dataSlot} {...props} />
  ),
  Fallback: ({
    className,
    "data-slot": dataSlot,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { "data-slot"?: string }) => (
    <div className={className} data-slot={dataSlot} {...props} />
  ),
}));

import { Avatar, AvatarImage, AvatarFallback } from "./avatar";

describe("Avatar", () => {
  it("should render without crashing", () => {
    const { container } = render(<Avatar />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='avatar'", () => {
    const { container } = render(<Avatar />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("avatar");
  });

  it("should apply default classes", () => {
    const { container } = render(<Avatar />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("relative");
    expect(className).toContain("flex");
    expect(className).toContain("size-8");
    expect(className).toContain("shrink-0");
    expect(className).toContain("overflow-hidden");
    expect(className).toContain("rounded-full");
  });

  it("should merge custom className with default classes", () => {
    const { container } = render(<Avatar className="custom-class" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("custom-class");
    expect(className).toContain("relative");
    expect(className).toContain("rounded-full");
  });

  it("should forward additional props to the root element", () => {
    const { container } = render(
      <Avatar data-testid="custom-avatar" aria-label="User avatar" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-avatar");
    expect(el.getAttribute("aria-label")).toBe("User avatar");
  });

  it("should render children", () => {
    render(
      <Avatar>
        <span data-testid="child">Child</span>
      </Avatar>
    );

    expect(screen.getByTestId("child")).not.toBeNull();
    expect(screen.getByTestId("child").textContent).toBe("Child");
  });
});

describe("AvatarImage", () => {
  it("should render without crashing", () => {
    const { container } = render(<AvatarImage />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='avatar-image'", () => {
    const { container } = render(<AvatarImage />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("avatar-image");
  });

  it("should apply default classes", () => {
    const { container } = render(<AvatarImage />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("aspect-square");
    expect(className).toContain("size-full");
  });

  it("should merge custom className with default classes", () => {
    const { container } = render(<AvatarImage className="custom-img" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("custom-img");
    expect(className).toContain("aspect-square");
  });

  it("should forward src prop", () => {
    const { container } = render(<AvatarImage src="https://example.com/avatar.png" />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("src")).toBe("https://example.com/avatar.png");
  });

  it("should forward alt prop", () => {
    const { container } = render(<AvatarImage alt="User avatar" />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("alt")).toBe("User avatar");
  });

  it("should forward additional props", () => {
    const { container } = render(<AvatarImage data-testid="custom-image" />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-image");
  });
});

describe("AvatarFallback", () => {
  it("should render without crashing", () => {
    const { container } = render(<AvatarFallback />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='avatar-fallback'", () => {
    const { container } = render(<AvatarFallback />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("avatar-fallback");
  });

  it("should apply default classes", () => {
    const { container } = render(<AvatarFallback />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("bg-muted");
    expect(className).toContain("flex");
    expect(className).toContain("size-full");
    expect(className).toContain("items-center");
    expect(className).toContain("justify-center");
    expect(className).toContain("rounded-full");
  });

  it("should merge custom className with default classes", () => {
    const { container } = render(<AvatarFallback className="custom-fallback" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("custom-fallback");
    expect(className).toContain("flex");
    expect(className).toContain("rounded-full");
  });

  it("should render text content", () => {
    render(<AvatarFallback>JD</AvatarFallback>);

    expect(screen.getByText("JD")).not.toBeNull();
    expect(screen.getByText("JD").textContent).toBe("JD");
  });

  it("should render children", () => {
    render(
      <AvatarFallback>
        <span data-testid="fallback-child">Child</span>
      </AvatarFallback>
    );

    expect(screen.getByTestId("fallback-child")).not.toBeNull();
    expect(screen.getByTestId("fallback-child").textContent).toBe("Child");
  });

  it("should forward additional props", () => {
    const { container } = render(
      <AvatarFallback data-testid="custom-fallback" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-fallback");
  });
});

describe("Avatar composition", () => {
  it("should render Avatar with AvatarImage and AvatarFallback together", () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="https://example.com/avatar.png" alt="User" />
        <AvatarFallback>U</AvatarFallback>
      </Avatar>
    );

    const avatar = container.firstChild as HTMLElement;
    expect(avatar.getAttribute("data-slot")).toBe("avatar");
    expect(screen.getByText("U")).not.toBeNull();
  });

  it("should render all three components with custom classes", () => {
    const { container } = render(
      <Avatar className="avatar-root">
        <AvatarImage className="avatar-img" src="https://example.com/img.png" />
        <AvatarFallback className="avatar-fallback">AB</AvatarFallback>
      </Avatar>
    );

    const avatar = container.firstChild as HTMLElement;
    const avatarClassName = avatar.getAttribute("class") || "";
    expect(avatarClassName).toContain("avatar-root");
    expect(screen.getByText("AB").getAttribute("class")).toContain("avatar-fallback");
  });
});
