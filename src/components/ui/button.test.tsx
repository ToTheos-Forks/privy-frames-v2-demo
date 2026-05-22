/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen } from "@testing-library/react";

// Mock @/lib/utils
jest.mock("@/lib/utils", () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(" "),
}));

// Mock @radix-ui/react-slot
jest.mock("@radix-ui/react-slot", () => ({
  Slot: React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & { "data-slot"?: string }
  >(({ className, "data-slot": dataSlot, ...props }, ref) => (
    <button
      ref={ref}
      className={className}
      data-slot={dataSlot}
      {...props}
    />
  )),
}));

import { Button, buttonVariants } from "./button";

describe("buttonVariants", () => {
  it("should return a string of classes", () => {
    const result = buttonVariants();
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("should return default variant and size classes when no args provided", () => {
    const result = buttonVariants();

    expect(result).toContain("bg-primary");
    expect(result).toContain("h-9");
  });

  it("should return destructive variant classes", () => {
    const result = buttonVariants({ variant: "destructive" });

    expect(result).toContain("bg-destructive");
    expect(result).toContain("text-white");
  });

  it("should return outline variant classes", () => {
    const result = buttonVariants({ variant: "outline" });

    expect(result).toContain("border");
    expect(result).toContain("bg-background");
  });

  it("should return secondary variant classes", () => {
    const result = buttonVariants({ variant: "secondary" });

    expect(result).toContain("bg-secondary");
    expect(result).toContain("text-secondary-foreground");
  });

  it("should return ghost variant classes", () => {
    const result = buttonVariants({ variant: "ghost" });

    expect(result).toContain("hover:bg-accent");
    expect(result).toContain("hover:text-accent-foreground");
  });

  it("should return link variant classes", () => {
    const result = buttonVariants({ variant: "link" });

    expect(result).toContain("text-primary");
    expect(result).toContain("underline-offset-4");
    expect(result).toContain("hover:underline");
  });

  it("should return sm size classes", () => {
    const result = buttonVariants({ size: "sm" });

    expect(result).toContain("h-8");
    expect(result).toContain("rounded-md");
  });

  it("should return lg size classes", () => {
    const result = buttonVariants({ size: "lg" });

    expect(result).toContain("h-10");
    expect(result).toContain("px-6");
  });

  it("should return icon size classes", () => {
    const result = buttonVariants({ size: "icon" });

    expect(result).toContain("size-9");
  });

  it("should merge variant and size classes together", () => {
    const result = buttonVariants({ variant: "destructive", size: "lg" });

    expect(result).toContain("bg-destructive");
    expect(result).toContain("h-10");
  });

  it("should append custom className", () => {
    const result = buttonVariants({ className: "my-custom-class" });

    expect(result).toContain("my-custom-class");
  });
});

describe("Button", () => {
  it("should render without crashing", () => {
    const { container } = render(<Button />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should render as a button element by default", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;

    expect(el.tagName.toLowerCase()).toBe("button");
  });

  it("should have data-slot='button'", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("button");
  });

  it("should apply default classes", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("inline-flex");
    expect(className).toContain("items-center");
    expect(className).toContain("justify-center");
    expect(className).toContain("rounded-md");
    expect(className).toContain("text-sm");
    expect(className).toContain("font-medium");
  });

  it("should apply default variant (default) classes", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("bg-primary");
    expect(className).toContain("text-primary-foreground");
  });

  it("should apply default size classes", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("h-9");
    expect(className).toContain("px-4");
    expect(className).toContain("py-2");
  });

  it("should apply destructive variant classes", () => {
    const { container } = render(<Button variant="destructive" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("bg-destructive");
    expect(className).toContain("text-white");
  });

  it("should apply outline variant classes", () => {
    const { container } = render(<Button variant="outline" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("border");
    expect(className).toContain("bg-background");
  });

  it("should apply secondary variant classes", () => {
    const { container } = render(<Button variant="secondary" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("bg-secondary");
    expect(className).toContain("text-secondary-foreground");
  });

  it("should apply ghost variant classes", () => {
    const { container } = render(<Button variant="ghost" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("hover:bg-accent");
    expect(className).toContain("hover:text-accent-foreground");
  });

  it("should apply link variant classes", () => {
    const { container } = render(<Button variant="link" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("text-primary");
    expect(className).toContain("underline-offset-4");
    expect(className).toContain("hover:underline");
  });

  it("should apply sm size classes", () => {
    const { container } = render(<Button size="sm" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("h-8");
    expect(className).toContain("rounded-md");
  });

  it("should apply lg size classes", () => {
    const { container } = render(<Button size="lg" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("h-10");
    expect(className).toContain("px-6");
  });

  it("should apply icon size classes", () => {
    const { container } = render(<Button size="icon" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("size-9");
  });

  it("should merge custom className with variant and size classes", () => {
    const { container } = render(
      <Button variant="destructive" size="lg" className="custom-class" />
    );
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("custom-class");
    expect(className).toContain("bg-destructive");
    expect(className).toContain("h-10");
  });

  it("should render children", () => {
    render(<Button>Click me</Button>);

    expect(screen.getByText("Click me")).not.toBeNull();
    expect(screen.getByText("Click me").textContent).toBe("Click me");
  });

  it("should render with complex children", () => {
    render(
      <Button>
        <span data-testid="icon">🔔</span>
        <span data-testid="label">Notifications</span>
      </Button>
    );

    expect(screen.getByTestId("icon")).not.toBeNull();
    expect(screen.getByTestId("label")).not.toBeNull();
  });

  it("should forward additional props to the root element", () => {
    const { container } = render(
      <Button data-testid="custom-button" aria-label="Custom button" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-button");
    expect(el.getAttribute("aria-label")).toBe("Custom button");
  });

  it("should forward onClick prop", () => {
    const handleClick = jest.fn();
    const { container } = render(<Button onClick={handleClick} />);
    const el = container.firstChild as HTMLElement;

    el.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should forward disabled prop", () => {
    const { container } = render(<Button disabled />);
    const el = container.firstChild as HTMLElement;

    expect(el.hasAttribute("disabled")).toBe(true);
  });

  it("should forward type prop", () => {
    const { container } = render(<Button type="submit" />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("type")).toBe("submit");
  });

  it("should render as Slot when asChild is true", () => {
    const { container } = render(<Button asChild />);
    const el = container.firstChild as HTMLElement;

    // When asChild is true, Slot is used which renders a button internally
    expect(el.tagName.toLowerCase()).toBe("button");
    expect(el.getAttribute("data-slot")).toBe("button");
  });

  it("should forward props to Slot when asChild is true", () => {
    const { container } = render(
      <Button asChild data-testid="slot-button" aria-label="Slot button" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("slot-button");
    expect(el.getAttribute("aria-label")).toBe("Slot button");
  });

  it("should render children when asChild is true", () => {
    render(
      <Button asChild>
        <span data-testid="child">Child content</span>
      </Button>
    );

    expect(screen.getByTestId("child")).not.toBeNull();
  });

  it("should apply variant and size classes when asChild is true", () => {
    const { container } = render(
      <Button asChild variant="ghost" size="sm" />
    );
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("hover:bg-accent");
    expect(className).toContain("h-8");
  });

  it("should have focus-visible related classes", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("focus-visible:border-ring");
    expect(className).toContain("focus-visible:ring-ring/50");
    expect(className).toContain("focus-visible:ring-[3px]");
  });

  it("should have disabled related classes", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("disabled:pointer-events-none");
    expect(className).toContain("disabled:opacity-50");
  });

  it("should have aria-invalid related classes", () => {
    const { container } = render(<Button />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("aria-invalid:ring-destructive/20");
    expect(className).toContain("aria-invalid:border-destructive");
  });

  it("should combine variant, size, and custom className correctly", () => {
    const { container } = render(
      <Button variant="outline" size="icon" className="my-btn" />
    );
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("my-btn");
    expect(className).toContain("border");
    expect(className).toContain("size-9");
  });
});
