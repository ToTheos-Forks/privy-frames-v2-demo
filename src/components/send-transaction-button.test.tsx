/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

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
const mockSendTransaction = jest.fn();
const mockConnectWallet = jest.fn();

jest.mock("@privy-io/react-auth", () => ({
  useSendTransaction: () => ({
    sendTransaction: mockSendTransaction,
  }),
  useWallets: jest.fn(),
  useConnectWallet: () => ({
    connectWallet: mockConnectWallet,
  }),
}));

import { useWallets } from "@privy-io/react-auth";
import { SendTransactionButton, default as SendTransactionButtonDefault } from "./send-transaction-button";

describe("SendTransactionButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("exports", () => {
    it("should export SendTransactionButton as a named export", () => {
      expect(SendTransactionButton).toBeDefined();
      expect(typeof SendTransactionButton).toBe("function");
    });

    it("should export SendTransactionButton as default export", () => {
      expect(SendTransactionButtonDefault).toBeDefined();
      expect(SendTransactionButtonDefault).toBe(SendTransactionButton);
    });
  });

  describe("when wallet is not connected", () => {
    beforeEach(() => {
      (useWallets as jest.Mock).mockReturnValue({ wallets: [] });
    });

    it("should render Connect Wallet button when no wallets", () => {
      render(<SendTransactionButton />);

      expect(screen.getByText("Connect Wallet")).not.toBeNull();
    });

    it("should not render Send Transaction button when no wallets", () => {
      render(<SendTransactionButton />);

      expect(screen.queryByText("Send Transaction")).toBeNull();
    });

    it("should call connectWallet when Connect Wallet button is clicked", () => {
      render(<SendTransactionButton />);

      const button = screen.getByText("Connect Wallet");
      fireEvent.click(button);

      expect(mockConnectWallet).toHaveBeenCalledTimes(1);
    });

    it("should not call sendTransaction when Connect Wallet button is clicked", () => {
      render(<SendTransactionButton />);

      const button = screen.getByText("Connect Wallet");
      fireEvent.click(button);

      expect(mockSendTransaction).not.toHaveBeenCalled();
    });
  });

  describe("when wallet is connected", () => {
    const mockWallet = {
      address: "0x1234567890abcdef1234567890abcdef12345678",
    };

    beforeEach(() => {
      (useWallets as jest.Mock).mockReturnValue({ wallets: [mockWallet] });
    });

    it("should render Send Transaction button when wallets exist", () => {
      render(<SendTransactionButton />);

      expect(screen.getByText("Send Transaction")).not.toBeNull();
    });

    it("should not render Connect Wallet button when wallets exist", () => {
      render(<SendTransactionButton />);

      expect(screen.queryByText("Connect Wallet")).toBeNull();
    });

    it("should call sendTransaction with correct parameters when Send Transaction is clicked", async () => {
      mockSendTransaction.mockResolvedValueOnce({});
      render(<SendTransactionButton />);

      const button = screen.getByText("Send Transaction");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSendTransaction).toHaveBeenCalledTimes(1);
      });

      expect(mockSendTransaction).toHaveBeenCalledWith(
        {
          to: "0x0000000000000000000000000000000000000000",
          value: 1,
          chainId: 1,
        },
        {
          address: mockWallet.address,
        }
      );
    });

    it("should not call connectWallet when Send Transaction button is clicked", async () => {
      mockSendTransaction.mockResolvedValueOnce({});
      render(<SendTransactionButton />);

      const button = screen.getByText("Send Transaction");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockConnectWallet).not.toHaveBeenCalled();
      });
    });

    it("should use the first wallet address from wallets array", async () => {
      const firstWallet = { address: "0xaaaa" };
      const secondWallet = { address: "0xbbbb" };
      (useWallets as jest.Mock).mockReturnValue({
        wallets: [firstWallet, secondWallet],
      });
      mockSendTransaction.mockResolvedValueOnce({});

      render(<SendTransactionButton />);

      const button = screen.getByText("Send Transaction");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSendTransaction).toHaveBeenCalledWith(
          expect.any(Object),
          expect.objectContaining({ address: firstWallet.address })
        );
      });
    });
  });

  describe("rendering structure", () => {
    it("should render a wrapper div element", () => {
      (useWallets as jest.Mock).mockReturnValue({ wallets: [] });
      const { container } = render(<SendTransactionButton />);

      expect(container.firstChild?.nodeName.toLowerCase()).toBe("div");
    });

    it("should render button inside a nested div when wallet is connected", () => {
      (useWallets as jest.Mock).mockReturnValue({
        wallets: [{ address: "0x1234" }],
      });
      const { container } = render(<SendTransactionButton />);

      const outerDiv = container.firstChild as HTMLElement;
      expect(outerDiv).not.toBeNull();

      const innerDiv = outerDiv.querySelector("div");
      expect(innerDiv).not.toBeNull();
    });

    it("should render button directly inside outer div when wallet is not connected", () => {
      (useWallets as jest.Mock).mockReturnValue({ wallets: [] });
      const { container } = render(<SendTransactionButton />);

      const outerDiv = container.firstChild as HTMLElement;
      expect(outerDiv).not.toBeNull();

      // When wallet is not connected, the Button is rendered directly (no nested div)
      const button = outerDiv.querySelector("button");
      expect(button).not.toBeNull();
    });
  });

  describe("button styling", () => {
    it("should apply w-full and my-2 classes to Connect Wallet button", () => {
      (useWallets as jest.Mock).mockReturnValue({ wallets: [] });
      const { container } = render(<SendTransactionButton />);

      const button = container.querySelector("button");
      expect(button).not.toBeNull();
      expect(button?.className).toContain("w-full");
      expect(button?.className).toContain("my-2");
    });

    it("should apply w-full and my-2 classes to Send Transaction button", () => {
      (useWallets as jest.Mock).mockReturnValue({
        wallets: [{ address: "0x1234" }],
      });
      const { container } = render(<SendTransactionButton />);

      const button = container.querySelector("button");
      expect(button).not.toBeNull();
      expect(button?.className).toContain("w-full");
      expect(button?.className).toContain("my-2");
    });
  });

});
