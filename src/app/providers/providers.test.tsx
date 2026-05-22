/**
 * @jest-environment jsdom
 */

import React from "react";
import { render, screen } from "@testing-library/react";

// Mock @privy-io/react-auth
const mockPrivyProvider = jest.fn(({ children, appId, config }) => (
  <div data-testid="privy-provider" data-app-id={appId} data-config={JSON.stringify(config)}>
    {children}
  </div>
));

jest.mock("@privy-io/react-auth", () => ({
  PrivyProvider: ({ children, appId, config }: { children: React.ReactNode; appId: string; config: object }) =>
    mockPrivyProvider({ children, appId, config }),
}));

// Import Providers after mock is set up
import { Providers } from "./providers";

describe("Providers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render without crashing", () => {
      render(<Providers><div>Test Child</div></Providers>);

      expect(screen.getByTestId("privy-provider")).not.toBeNull();
    });

    it("should render children inside PrivyProvider", () => {
      render(<Providers><span data-testid="child">Hello</span></Providers>);

      expect(screen.getByTestId("child")).not.toBeNull();
      expect(screen.getByText("Hello")).not.toBeNull();
    });

    it("should render multiple children", () => {
      render(
        <Providers>
          <h1>Header</h1>
          <p>Paragraph</p>
        </Providers>
      );

      expect(screen.getByText("Header")).not.toBeNull();
      expect(screen.getByText("Paragraph")).not.toBeNull();
    });

    it("should render with null children", () => {
      const { container } = render(<Providers>{null}</Providers>);

      expect(container.querySelector('[data-testid="privy-provider"]')).not.toBeNull();
    });
  });

  describe("PrivyProvider props", () => {
    it("should pass the NEXT_PUBLIC_PRIVY_APP_ID env variable as appId", () => {
      const originalEnv = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
      process.env.NEXT_PUBLIC_PRIVY_APP_ID = "test-app-id-123";

      jest.resetModules();
      jest.mock("@privy-io/react-auth", () => ({
        PrivyProvider: ({ children, appId, config }: { children: React.ReactNode; appId: string; config: object }) =>
          mockPrivyProvider({ children, appId, config }),
      }));

      const { Providers: ProvidersWithEnv } = require("./providers");
      render(<ProvidersWithEnv><div>Child</div></ProvidersWithEnv>);

      expect(mockPrivyProvider).toHaveBeenCalledWith(
        expect.objectContaining({ appId: "test-app-id-123" })
      );

      process.env.NEXT_PUBLIC_PRIVY_APP_ID = originalEnv;
    });

    it("should pass empty string as appId when NEXT_PUBLIC_PRIVY_APP_ID is not set", () => {
      const originalEnv = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
      delete process.env.NEXT_PUBLIC_PRIVY_APP_ID;

      jest.resetModules();
      jest.mock("@privy-io/react-auth", () => ({
        PrivyProvider: ({ children, appId, config }: { children: React.ReactNode; appId: string; config: object }) =>
          mockPrivyProvider({ children, appId, config }),
      }));

      const { Providers: ProvidersNoEnv } = require("./providers");
      render(<ProvidersNoEnv><div>Child</div></ProvidersNoEnv>);

      expect(mockPrivyProvider).toHaveBeenCalledWith(
        expect.objectContaining({ appId: "" })
      );

      process.env.NEXT_PUBLIC_PRIVY_APP_ID = originalEnv;
    });

    it("should pass correct config with appearance.walletList set to detected_wallets", () => {
      render(<Providers><div>Child</div></Providers>);

      expect(mockPrivyProvider).toHaveBeenCalledWith(
        expect.objectContaining({
          config: {
            appearance: {
              walletList: ["detected_wallets"],
            },
          },
        })
      );
    });
  });

  describe("default export", () => {
    it("should export Providers as a named function", () => {
      expect(Providers).toBeDefined();
      expect(typeof Providers).toBe("function");
    });
  });
});
