/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";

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

// Mock @privy-io/react-auth
const mockUsePrivy = jest.fn();
const mockUseLoginToMiniApp = jest.fn();
const mockUseWallets = jest.fn();
const mockSignIn = jest.fn().mockResolvedValue({ message: "signed-message", signature: "0xsignature" });
const mockReady = jest.fn();

jest.mock("@privy-io/react-auth", () => ({
  usePrivy: () => mockUsePrivy(),
  useWallets: () => mockUseWallets(),
}));

jest.mock("@privy-io/react-auth/farcaster", () => ({
  useLoginToMiniApp: () => mockUseLoginToMiniApp(),
}));

// Mock @farcaster/miniapp-sdk
jest.mock("@farcaster/miniapp-sdk", () => ({
  __esModule: true,
  default: {
    actions: {
      get ready() {
        return mockReady;
      },
      get signIn() {
        return mockSignIn;
      },
    },
  },
}));

// Mock child components
jest.mock("@/components/ui/button", () => ({
  Button: React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string }
  >(({ children, onClick, variant, className, ...props }, ref) => (
    <button
      ref={ref}
      onClick={onClick}
      data-variant={variant}
      className={className}
      {...props}
    >
      {children}
    </button>
  )),
}));

jest.mock("@/components/user-info", () => ({
  __esModule: true,
  default: () => <div data-testid="user-info">User Info</div>,
}));

jest.mock("@/components/ui/fullscreen-loader", () => ({
  FullScreenLoader: () => <div data-testid="fullscreen-loader">Loading...</div>,
}));

jest.mock("@/components/send-transaction-button", () => ({
  __esModule: true,
  default: () => <div data-testid="send-transaction-button">Send Transaction</div>,
}));

// Import Home after mocks are set up
import Home from "./page";

describe("Home", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("loading state", () => {
    it("should render FullScreenLoader when not ready", () => {
      mockUsePrivy.mockReturnValue({ ready: false, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      expect(screen.getByTestId("fullscreen-loader")).not.toBeNull();
    });

    it("should not render the title when not ready", () => {
      mockUsePrivy.mockReturnValue({ ready: false, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      expect(screen.queryByText("Privy Farcaster Miniapp Demo")).toBeNull();
    });
  });

  describe("unauthenticated state", () => {
    beforeEach(() => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });
    });

    it("should render the title", () => {
      render(<Home />);

      expect(screen.getByText("Privy Farcaster Miniapp Demo")).not.toBeNull();
    });

    it("should render a Login button", () => {
      render(<Home />);

      expect(screen.getByText("Login")).not.toBeNull();
    });

    it("should not render UserInfo when not authenticated", () => {
      render(<Home />);

      expect(screen.queryByTestId("user-info")).toBeNull();
    });

    it("should not render SendTransactionButton when not authenticated", () => {
      render(<Home />);

      expect(screen.queryByTestId("send-transaction-button")).toBeNull();
    });

    it("should not render Logout button when not authenticated", () => {
      render(<Home />);

      expect(screen.queryByText("Logout")).toBeNull();
    });

    it("should not display connected wallet info when no wallets", () => {
      render(<Home />);

      expect(screen.queryByText(/Connected Wallet:/)).toBeNull();
    });

    it("should call login when Login button is clicked", () => {
      const mockLogin = jest.fn();
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: false, login: mockLogin, logout: jest.fn() });

      render(<Home />);

      const loginButton = screen.getByText("Login");
      fireEvent.click(loginButton);

      expect(mockLogin).toHaveBeenCalledTimes(1);
    });
  });

  describe("authenticated state", () => {
    const mockWallet = { address: "0x1234567890abcdef1234567890abcdef12345678" };

    beforeEach(() => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [mockWallet] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });
    });

    it("should render the title", () => {
      render(<Home />);

      expect(screen.getByText("Privy Farcaster Miniapp Demo")).not.toBeNull();
    });

    it("should render UserInfo when authenticated", () => {
      render(<Home />);

      expect(screen.getByTestId("user-info")).not.toBeNull();
    });

    it("should render SendTransactionButton when authenticated", () => {
      render(<Home />);

      expect(screen.getByTestId("send-transaction-button")).not.toBeNull();
    });

    it("should render Logout button when authenticated", () => {
      render(<Home />);

      expect(screen.getByText("Logout")).not.toBeNull();
    });

    it("should display connected wallet address (first 6 and last 4 chars)", () => {
      render(<Home />);

      expect(screen.getByText("Connected Wallet: 0x1234...5678")).not.toBeNull();
    });

    it("should not render Login button when authenticated", () => {
      render(<Home />);

      expect(screen.queryByText("Login")).toBeNull();
    });

    it("should call logout when Logout button is clicked", () => {
      const mockLogout = jest.fn();
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: mockLogout });

      render(<Home />);

      const logoutButton = screen.getByText("Logout");
      fireEvent.click(logoutButton);

      expect(mockLogout).toHaveBeenCalledTimes(1);
    });

    it("should not call login when Logout button is clicked", () => {
      const mockLogin = jest.fn();
      const mockLogout = jest.fn();
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: mockLogin, logout: mockLogout });

      render(<Home />);

      const logoutButton = screen.getByText("Logout");
      fireEvent.click(logoutButton);

      expect(mockLogin).not.toHaveBeenCalled();
    });
  });

  describe("wallet address display", () => {
    it("should display truncated wallet address with correct slice", () => {
      const wallet = { address: "0xabcdef1234567890abcdef1234567890abcdef12" };
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [wallet] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      expect(screen.getByText("Connected Wallet: 0xabcd...ef12")).not.toBeNull();
    });

    it("should not display wallet info when wallets array is empty", () => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      expect(screen.queryByText(/Connected Wallet:/)).toBeNull();
    });
  });

  describe("auto-login effect", () => {
    it("should call initLoginToMiniApp and loginToMiniApp when ready and not authenticated", async () => {
      const mockInitLogin = jest.fn().mockResolvedValue({ nonce: "test-nonce" });
      const mockLoginToMiniApp = jest.fn().mockResolvedValue(undefined);
      mockSignIn.mockResolvedValue({ message: "signed-message", signature: "0xsignature" });

      mockUsePrivy.mockReturnValue({ ready: true, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: mockInitLogin, loginToMiniApp: mockLoginToMiniApp });

      render(<Home />);

      await waitFor(() => {
        expect(mockInitLogin).toHaveBeenCalledTimes(1);
      });

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith({ nonce: "test-nonce" });
      });

      await waitFor(() => {
        expect(mockLoginToMiniApp).toHaveBeenCalledWith({
          message: "signed-message",
          signature: "0xsignature",
        });
      });
    });

    it("should not call login functions when already authenticated", () => {
      const mockInitLogin = jest.fn();
      const mockLoginToMiniApp = jest.fn();

      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: mockInitLogin, loginToMiniApp: mockLoginToMiniApp });

      render(<Home />);

      expect(mockInitLogin).not.toHaveBeenCalled();
      expect(mockLoginToMiniApp).not.toHaveBeenCalled();
    });

    it("should not call login functions when not ready", () => {
      const mockInitLogin = jest.fn();
      const mockLoginToMiniApp = jest.fn();

      mockUsePrivy.mockReturnValue({ ready: false, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: mockInitLogin, loginToMiniApp: mockLoginToMiniApp });

      render(<Home />);

      expect(mockInitLogin).not.toHaveBeenCalled();
      expect(mockLoginToMiniApp).not.toHaveBeenCalled();
    });
  });

  describe("miniapp SDK effect", () => {
    it("should call miniappSdk.actions.ready on mount", () => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      expect(mockReady).toHaveBeenCalledTimes(1);
    });

    it("should only call miniappSdk.actions.ready once", () => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: false, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      const { rerender } = render(<Home />);

      expect(mockReady).toHaveBeenCalledTimes(1);

      mockReady.mockClear();
      rerender(<Home />);

      expect(mockReady).not.toHaveBeenCalled();
    });
  });

  describe("rendering structure", () => {
    it("should render with a root div container", () => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      const { container } = render(<Home />);

      expect(container.firstChild).not.toBeNull();
    });

    it("should render h1 title element", () => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      const title = screen.getByText("Privy Farcaster Miniapp Demo");
      expect(title.tagName.toLowerCase()).toBe("h1");
    });

    it("should render Logout button with secondary variant", () => {
      mockUsePrivy.mockReturnValue({ ready: true, authenticated: true, login: jest.fn(), logout: jest.fn() });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseLoginToMiniApp.mockReturnValue({ initLoginToMiniApp: jest.fn().mockResolvedValue({ nonce: "test-nonce" }), loginToMiniApp: jest.fn().mockResolvedValue(undefined) });

      render(<Home />);

      const logoutButton = screen.getByText("Logout");
      expect(logoutButton.getAttribute("data-variant")).toBe("secondary");
    });
  });

  describe("default export", () => {
    it("should export Home as default", () => {
      expect(Home).toBeDefined();
      expect(typeof Home).toBe("function");
    });
  });
});
