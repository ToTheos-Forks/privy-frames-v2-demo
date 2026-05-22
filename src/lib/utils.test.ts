import { cn } from "./utils";

describe("cn", () => {
  it("should return an empty string when no inputs are provided", () => {
    expect(cn()).toBe("");
  });

  it("should return a single class name", () => {
    expect(cn("foo")).toBe("foo");
  });

  it("should merge multiple class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("should filter out falsy values (false, null, undefined, 0)", () => {
    expect(cn("foo", false && "bar", null, undefined, 0 && "baz")).toBe("foo");
  });

  it("should handle conditional class names", () => {
    const isActive = true;
    const isDisabled = false;
    expect(cn("btn", isActive && "btn-active", isDisabled && "btn-disabled")).toBe(
      "btn btn-active"
    );
  });

  it("should merge conflicting Tailwind classes using tailwind-merge", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("should merge Tailwind classes with regular class names", () => {
    expect(cn("btn", "px-2", "px-4")).toBe("btn px-4");
  });

  it("should handle array inputs", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
  });

  it("should handle nested arrays and conditional logic", () => {
    const condition = true;
    expect(cn(["foo", condition && "bar"])).toBe("foo bar");
  });

  it("should handle object inputs (clsx behavior)", () => {
    expect(cn({ foo: true, bar: false })).toBe("foo");
  });

  it("should not deduplicate identical non-Tailwind class names (clsx behavior)", () => {
    expect(cn("foo", "foo")).toBe("foo foo");
  });

  it("should handle complex Tailwind conflict resolution", () => {
    expect(cn("p-4 p-6 m-2", "p-8")).toBe("m-2 p-8");
  });

  it("should handle empty strings and whitespace", () => {
    expect(cn("", "foo", "  ", "bar")).toBe("foo bar");
  });

  it("should handle mixed input types", () => {
    expect(
      cn("base", ["nested", "array"], { objectClass: true, skipped: false }, "trailing")
    ).toBe("base nested array objectClass trailing");
  });
});
