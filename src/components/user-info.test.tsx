/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen, act, waitFor } from "@testing-library/react";

// Mock @/lib/utils
jest.mock("@/lib/utils", () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(" "),
}));

// Mock @radix-ui/react-accordion
jest.mock("@radix-ui/react-accordion", () => ({
  Root: ({
    className,
    "data-slot": dataSlot,
    type,
    collapsible,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    "data-slot"?: string;
    type?: string;
    collapsible?: boolean;
  }) => (
    <div className={className} data-slot={dataSlot} data-type={type} data-collapsible={collapsible} {...props} />
  ),
  Item: ({
    className,
    "data-slot": dataSlot,
    value,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { "data-slot"?: string; value?: string }) => (
    <div className={className} data-slot={dataSlot} data-value={value} {...props} />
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

// Mock @privy-io/react-auth
const mockUsePrivy = jest.fn();

jest.mock("@privy-io/react-auth", () => ({
  usePrivy: () => mockUsePrivy(),
}));

// Mock @farcaster/miniapp-sdk
const mockContextPromise = {
  then: jest.fn(),
};

jest.mock("@farcaster/miniapp-sdk", () => ({
  __esModule: true,
  default: {
    context: mockContextPromise,
  },
}));

// Import UserInfo after mocks
import UserInfo from "./user-info";

describe("UserInfo", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("rendering", () => {
    it("should render without crashing", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      render(<UserInfo />);

      expect(screen.getByText("Privy User Object")).not.toBeNull();
    });

    it("should render the Privy User Object accordion section", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      render(<UserInfo />);

      expect(screen.getByText("Privy User Object")).not.toBeNull();
    });

    it("should render the accordion with type='single' and collapsible", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      const { container } = render(<UserInfo />);

      const accordion = container.firstChild as HTMLElement;
      expect(accordion.getAttribute("data-type")).toBe("single");
      expect(accordion.getAttribute("data-collapsible")).toBe("true");
    });
  });

  describe("Privy User Object section", () => {
    it("should display null when user is null", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      render(<UserInfo />);

      const preElements = screen.getAllByText("null");
      const privyPre = preElements.find(
        (el) => el.tagName.toLowerCase() === "pre"
      );
      expect(privyPre).not.toBeNull();
      expect(privyPre?.textContent).toBe("null");
    });

    it("should display the user object as formatted JSON", () => {
      const mockUser = {
        id: "user-123",
        email: { address: "test@example.com", verified: true },
        wallet: { address: "0x1234567890abcdef" },
      };
      mockUsePrivy.mockReturnValue({ user: mockUser });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      const { container } = render(<UserInfo />);

      const expectedJson = JSON.stringify(mockUser, null, 2);
      const pres = container.querySelectorAll("pre");
      const privyPre = Array.from(pres).find(
        (el) => el.textContent?.includes('"id": "user-123"')
      );
      expect(privyPre).not.toBeNull();
      expect(privyPre?.textContent).toContain(expectedJson);
    });

    it("should display undefined when user is undefined", () => {
      mockUsePrivy.mockReturnValue({ user: undefined });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      const { container } = render(<UserInfo />);

      const pres = container.querySelectorAll("pre");
      const privyPre = Array.from(pres).find(
        (el) => el.closest("[data-value]")?.getAttribute("data-value") === "item-2"
      );
      expect(privyPre).not.toBeNull();
      expect(privyPre?.textContent?.trim()).toBe("");
    });

    it("should display an empty object when user is empty object", () => {
      mockUsePrivy.mockReturnValue({ user: {} });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      render(<UserInfo />);

      expect(screen.getByText("{}")).not.toBeNull();
    });
  });

  describe("Farcaster User Context section", () => {
    it("should not render Farcaster User Context section when context is not available", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      render(<UserInfo />);

      expect(screen.queryByText("Farcaster User Context")).toBeNull();
    });

    it("should not render Farcaster User Context section initially before context resolves", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => new Promise(() => {}));

      render(<UserInfo />);

      expect(screen.queryByText("Farcaster User Context")).toBeNull();
    });

    it("should render Farcaster User Context section when context is available", async () => {
      const mockContext = {
        userFid: "12345",
        signerState: {
          state: "approved",
        },
      };
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation((cb: (ctx: typeof mockContext) => void) => {
        const promise = Promise.resolve(mockContext);
        return promise.then(cb);
      });

      render(<UserInfo />);

      await act(async () => {
        jest.advanceTimersByTime(0);
      });

      await waitFor(() => {
        expect(screen.getByText("Farcaster User Context")).not.toBeNull();
      });
    });

    it("should display the context object as formatted JSON when available", async () => {
      const mockContext = {
        userFid: "12345",
        signerState: {
          state: "approved",
        },
      };
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation((cb: (ctx: typeof mockContext) => void) => {
        const promise = Promise.resolve(mockContext);
        return promise.then(cb);
      });

      const { container } = render(<UserInfo />);

      await act(async () => {
        jest.advanceTimersByTime(0);
      });

      const expectedJson = JSON.stringify(mockContext, null, 2);
      await waitFor(() => {
        const pres = container.querySelectorAll("pre");
        const farcasterPre = Array.from(pres).find(
          (el) => el.textContent?.includes('"userFid": "12345"')
        );
        expect(farcasterPre).not.toBeNull();
        expect(farcasterPre?.textContent).toContain(expectedJson);
      });
    });

    it("should render both accordion items when context is available", async () => {
      const mockContext = { userFid: "12345" };
      mockUsePrivy.mockReturnValue({ user: { id: "user-1" } });
      mockContextPromise.then.mockImplementation((cb: (ctx: typeof mockContext) => void) => {
        const promise = Promise.resolve(mockContext);
        return promise.then(cb);
      });

      render(<UserInfo />);

      await act(async () => {
        jest.advanceTimersByTime(0);
      });

      await waitFor(() => {
        expect(screen.getByText("Farcaster User Context")).not.toBeNull();
        expect(screen.getByText("Privy User Object")).not.toBeNull();
      });
    });

    it("should render accordion items with correct values", async () => {
      const mockContext = { userFid: "12345" };
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation((cb: (ctx: typeof mockContext) => void) => {
        const promise = Promise.resolve(mockContext);
        return promise.then(cb);
      });

      const { container } = render(<UserInfo />);

      await act(async () => {
        jest.advanceTimersByTime(0);
      });

      await waitFor(() => {
        const items = container.querySelectorAll("[data-value]");
        const values = Array.from(items).map((item) =>
          (item as HTMLElement).getAttribute("data-value")
        );
        expect(values).toContain("item-1");
        expect(values).toContain("item-2");
      });
    });
  });

  describe("useEffect for context loading", () => {
    it("should call miniappSdk.context.then on mount", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      render(<UserInfo />);

      expect(mockContextPromise.then).toHaveBeenCalledTimes(1);
    });

    it("should only call context.then once even on re-render", () => {
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation(() => Promise.resolve(undefined));

      const { rerender } = render(<UserInfo />);

      expect(mockContextPromise.then).toHaveBeenCalledTimes(1);

      mockContextPromise.then.mockClear();
      rerender(<UserInfo />);

      expect(mockContextPromise.then).not.toHaveBeenCalled();
    });

    it("should set context state when the promise resolves", async () => {
      const mockContext = { userFid: "99999" };
      mockUsePrivy.mockReturnValue({ user: null });
      mockContextPromise.then.mockImplementation((cb: (ctx: typeof mockContext) => void) => {
        const promise = Promise.resolve(mockContext);
        return promise.then(cb);
      });

      render(<UserInfo />);

      await act(async () => {
        jest.advanceTimersByTime(0);
      });

      await waitFor(() => {
        expect(screen.getByText("Farcaster User Context")).not.toBeNull();
      });
    });
  });

  describe("default export", () => {
    it("should export UserInfo as default", () => {
      expect(UserInfo).toBeDefined();
      expect(typeof UserInfo).toBe("function");
    });
  });
});
