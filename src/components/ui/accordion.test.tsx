/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen } from "@testing-library/react";

// Mock @/lib/utils
jest.mock("@/lib/utils", () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(" "),
}));

// Mock lucide-react
jest.mock("lucide-react", () => ({
  ChevronDownIcon: (
    props: React.SVGProps<SVGSVGElement> & { "data-slot"?: string }
  ) => <svg data-slot="chevron-down" {...props} />,
}));

// Mock @radix-ui/react-accordion
jest.mock("@radix-ui/react-accordion", () => ({
  Root: ({
    className,
    "data-slot": dataSlot,
    collapsible,
    type,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    "data-slot"?: string;
    collapsible?: boolean;
    type?: string;
  }) => (
    <div className={className} data-slot={dataSlot} {...props} />
  ),
  Item: ({
    className,
    "data-slot": dataSlot,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { "data-slot"?: string }) => (
    <div className={className} data-slot={dataSlot} {...props} />
  ),
  Header: ({
    className,
    "data-slot": dataSlot,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { "data-slot"?: string }) => (
    <div className={className} data-slot={dataSlot} {...props} />
  ),
  Trigger: ({
    className,
    children,
    "data-slot": dataSlot,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    "data-slot"?: string;
    children?: React.ReactNode;
  }) => (
    <div data-slot="accordion-header">
      <button className={className} data-slot={dataSlot} {...props}>
        {children}
      </button>
    </div>
  ),
  Content: ({
    className,
    children,
    "data-slot": dataSlot,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    "data-slot"?: string;
    children?: React.ReactNode;
  }) => (
    <div className={className} data-slot={dataSlot} {...props}>
      {children}
    </div>
  ),
}));

import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "./accordion";

describe("Accordion", () => {
  it("should render without crashing", () => {
    const { container } = render(<Accordion type="single" collapsible />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='accordion'", () => {
    const { container } = render(<Accordion type="single" collapsible />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("accordion");
  });

  it("should forward additional props to the root element", () => {
    const { container } = render(
      <Accordion type="single" collapsible data-testid="custom-accordion" aria-label="Test accordion" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-accordion");
    expect(el.getAttribute("aria-label")).toBe("Test accordion");
  });

  it("should render children", () => {
    render(
      <Accordion type="single" collapsible>
        <span data-testid="child">Child</span>
      </Accordion>
    );

    expect(screen.getByTestId("child")).not.toBeNull();
    expect(screen.getByTestId("child").textContent).toBe("Child");
  });
});

describe("AccordionItem", () => {
  it("should render without crashing", () => {
    const { container } = render(<AccordionItem value="item" />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='accordion-item'", () => {
    const { container } = render(<AccordionItem value="item" />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("accordion-item");
  });

  it("should apply default classes", () => {
    const { container } = render(<AccordionItem value="item" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("border-b");
    expect(className).toContain("last:border-b-0");
  });

  it("should merge custom className with default classes", () => {
    const { container } = render(<AccordionItem className="custom-class" value="item" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("custom-class");
    expect(className).toContain("border-b");
    expect(className).toContain("last:border-b-0");
  });

  it("should forward additional props to the root element", () => {
    const { container } = render(
      <AccordionItem data-testid="custom-item" aria-label="Test item" value="item" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-item");
    expect(el.getAttribute("aria-label")).toBe("Test item");
  });

  it("should render children", () => {
    render(
      <AccordionItem value="item">
        <span data-testid="child">Child</span>
      </AccordionItem>
    );

    expect(screen.getByTestId("child")).not.toBeNull();
    expect(screen.getByTestId("child").textContent).toBe("Child");
  });
});

describe("AccordionTrigger", () => {
  it("should render without crashing", () => {
    const { container } = render(<AccordionTrigger />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='accordion-trigger'", () => {
    const { container } = render(<AccordionTrigger />);
    const el = container.querySelector("[data-slot='accordion-trigger']");

    expect(el).not.toBeNull();
    expect((el as HTMLElement).getAttribute("data-slot")).toBe("accordion-trigger");
  });

  it("should apply default classes", () => {
    const { container } = render(<AccordionTrigger />);
    const trigger = container.querySelector("[data-slot='accordion-trigger']") as HTMLElement;
    const className = trigger.getAttribute("class") || "";

    expect(className).toContain("focus-visible:border-ring");
    expect(className).toContain("focus-visible:ring-ring/50");
    expect(className).toContain("flex");
    expect(className).toContain("flex-1");
    expect(className).toContain("items-start");
    expect(className).toContain("justify-between");
    expect(className).toContain("gap-4");
    expect(className).toContain("rounded-md");
    expect(className).toContain("py-4");
    expect(className).toContain("text-left");
    expect(className).toContain("text-sm");
    expect(className).toContain("font-medium");
    expect(className).toContain("transition-all");
    expect(className).toContain("outline-none");
    expect(className).toContain("hover:underline");
    expect(className).toContain("focus-visible:ring-[3px]");
    expect(className).toContain("disabled:pointer-events-none");
    expect(className).toContain("disabled:opacity-50");
    expect(className).toContain("[&[data-state=open]>svg]:rotate-180");
  });

  it("should merge custom className with default classes", () => {
    const { container } = render(<AccordionTrigger className="custom-class" />);
    const trigger = container.querySelector("[data-slot='accordion-trigger']") as HTMLElement;
    const className = trigger.getAttribute("class") || "";

    expect(className).toContain("custom-class");
    expect(className).toContain("flex");
    expect(className).toContain("py-4");
  });

  it("should render children", () => {
    render(<AccordionTrigger>Trigger Text</AccordionTrigger>);

    expect(screen.getByText("Trigger Text")).not.toBeNull();
    expect(screen.getByText("Trigger Text").textContent).toBe("Trigger Text");
  });

  it("should render a ChevronDownIcon", () => {
    const { container } = render(<AccordionTrigger>Trigger</AccordionTrigger>);
    const chevron = container.querySelector("[data-slot='chevron-down']");

    expect(chevron).not.toBeNull();
  });

  it("should forward additional props to the trigger element", () => {
    const { container } = render(
      <AccordionTrigger data-testid="custom-trigger" disabled />
    );
    const trigger = container.querySelector("[data-slot='accordion-trigger']") as HTMLElement;

    expect(trigger.getAttribute("data-testid")).toBe("custom-trigger");
    expect(trigger.getAttribute("disabled")).toBe("");
  });

  it("should render within a Header wrapper", () => {
    const { container } = render(<AccordionTrigger>Trigger</AccordionTrigger>);
    const header = container.querySelector("[data-slot='accordion-header']");

    expect(header).not.toBeNull();
  });
});

describe("AccordionContent", () => {
  it("should render without crashing", () => {
    const { container } = render(<AccordionContent />);

    expect(container.firstChild).not.toBeNull();
  });

  it("should have data-slot='accordion-content'", () => {
    const { container } = render(<AccordionContent />);
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-slot")).toBe("accordion-content");
  });

  it("should apply default classes", () => {
    const { container } = render(<AccordionContent />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("data-[state=closed]:animate-accordion-up");
    expect(className).toContain("data-[state=open]:animate-accordion-down");
    expect(className).toContain("overflow-hidden");
    expect(className).toContain("text-sm");
  });

  it("should merge custom className with default classes", () => {
    const { container } = render(<AccordionContent className="custom-class" />);
    const el = container.firstChild as HTMLElement;
    const className = el.getAttribute("class") || "";

    expect(className).toContain("data-[state=closed]:animate-accordion-up");
    expect(className).toContain("data-[state=open]:animate-accordion-down");
    expect(className).toContain("overflow-hidden");
    expect(className).toContain("text-sm");
  });

  it("should render children", () => {
    render(<AccordionContent>Content Text</AccordionContent>);

    expect(screen.getByText("Content Text")).not.toBeNull();
    expect(screen.getByText("Content Text").textContent).toBe("Content Text");
  });

  it("should wrap children in a div with pt-0 pb-4 classes", () => {
    const { container } = render(<AccordionContent>Content</AccordionContent>);
    const innerDiv = container.querySelector("[data-slot='accordion-content'] > div");

    expect(innerDiv).not.toBeNull();
    const innerClassName = innerDiv?.getAttribute("class") || "";
    expect(innerClassName).toContain("pt-0");
    expect(innerClassName).toContain("pb-4");
  });

  it("should merge custom className on the inner wrapper div", () => {
    const { container } = render(<AccordionContent className="custom-class">Content</AccordionContent>);
    const innerDiv = container.querySelector("[data-slot='accordion-content'] > div");

    expect(innerDiv).not.toBeNull();
    const innerClassName = innerDiv?.getAttribute("class") || "";
    expect(innerClassName).toContain("custom-class");
    expect(innerClassName).toContain("pt-0");
    expect(innerClassName).toContain("pb-4");
  });

  it("should forward additional props to the content element", () => {
    const { container } = render(
      <AccordionContent data-testid="custom-content" />
    );
    const el = container.firstChild as HTMLElement;

    expect(el.getAttribute("data-testid")).toBe("custom-content");
  });
});

describe("Accordion composition", () => {
  it("should render a complete accordion structure", () => {
    const { container } = render(
      <Accordion type="single" collapsible>
        <AccordionItem value="item">
          <AccordionTrigger>Item 1</AccordionTrigger>
          <AccordionContent>Content 1</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    const accordion = container.firstChild as HTMLElement;
    expect(accordion.getAttribute("data-slot")).toBe("accordion");
    expect(screen.getByText("Item 1")).not.toBeNull();
    expect(screen.getByText("Content 1")).not.toBeNull();
  });

  it("should render multiple accordion items", () => {
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="item-1" data-testid="item-1">
          <AccordionTrigger>Item 1</AccordionTrigger>
          <AccordionContent>Content 1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2" data-testid="item-2">
          <AccordionTrigger>Item 2</AccordionTrigger>
          <AccordionContent>Content 2</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    expect(screen.getByTestId("item-1")).not.toBeNull();
    expect(screen.getByTestId("item-2")).not.toBeNull();
    expect(screen.getByText("Item 1")).not.toBeNull();
    expect(screen.getByText("Item 2")).not.toBeNull();
    expect(screen.getByText("Content 1")).not.toBeNull();
    expect(screen.getByText("Content 2")).not.toBeNull();
  });

  it("should apply custom classes to all components in composition", () => {
    const { container } = render(
      <Accordion type="single" collapsible className="root-class">
        <AccordionItem value="item" className="item-class">
          <AccordionTrigger className="trigger-class">Trigger</AccordionTrigger>
          <AccordionContent className="content-class">Content</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    const accordion = container.firstChild as HTMLElement;
    const accordionClassName = accordion.getAttribute("class") || "";
    expect(accordionClassName).toContain("root-class");

    const item = screen.getByText("Trigger").closest("[data-slot='accordion-item']") as HTMLElement;
    expect(item.getAttribute("class")).toContain("item-class");

    const trigger = screen.getByText("Trigger").closest("[data-slot='accordion-trigger']") as HTMLElement;
    expect(trigger.getAttribute("class")).toContain("trigger-class");

    expect(screen.getByText("Content").getAttribute("class")).toContain("content-class");
  });
});
