/**
 * @jest-environment jsdom
 */

import React from "react";
import { renderToString } from "react-dom/server";

// Mock next/font/google
jest.mock("next/font/google", () => ({
  Geist: () => ({
    variable: "--font-geist-sans",
    className: "geist-sans",
  }),
  Geist_Mono: () => ({
    variable: "--font-geist-mono",
    className: "geist-mono",
  }),
}));

// Mock globals.css import
jest.mock("./globals.css", () => ({}), { virtual: true });

// Mock the Providers component
jest.mock("./providers/providers", () => ({
  Providers: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "providers" }, children),
}));

// Import layout after mocks are set up
import RootLayout, { generateMetadata } from "./layout";

describe("generateMetadata", () => {
  it("should return metadata with correct title", async () => {
    const metadata = await generateMetadata();

    expect(metadata.title).toBe("Privy Farcaster Miniapp Demo");
  });

  it("should return openGraph metadata with correct title and description", async () => {
    const metadata = await generateMetadata();

    expect(metadata.openGraph).toEqual({
      title: "Privy Farcaster Miniapp Demo",
      description: "A Privy Farcaster Miniapp demo app.",
    });
  });

  it("should include fc:frame in other metadata", async () => {
    const metadata = await generateMetadata();

    expect(metadata.other).toBeDefined();
    expect(metadata.other?.["fc:frame"]).toBeDefined();
  });

  it("should have valid JSON in fc:frame", async () => {
    const metadata = await generateMetadata();
    const frameJson = metadata.other?.["fc:frame"];

    expect(() => JSON.parse(frameJson as string)).not.toThrow();
  });

  it("should have correct frame structure when parsed", async () => {
    const metadata = await generateMetadata();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.version).toBe("next");
    expect(frame.button).toBeDefined();
    expect(frame.button.title).toBe("Privy Farcaster Miniapp Demo");
    expect(frame.button.action.type).toBe("launch_frame");
  });

  it("should use NEXT_PUBLIC_URL for frame imageUrl when set", async () => {
    const originalEnv = process.env.NEXT_PUBLIC_URL;
    process.env.NEXT_PUBLIC_URL = "https://example.com";

    jest.resetModules();
    jest.mock("next/font/google", () => ({
      Geist: () => ({ variable: "--font-geist-sans", className: "geist-sans" }),
      Geist_Mono: () => ({ variable: "--font-geist-mono", className: "geist-mono" }),
    }));
    jest.mock("./globals.css", () => ({}), { virtual: true });
    jest.mock("./providers/providers", () => ({
      Providers: ({ children }: { children: React.ReactNode }) =>
        React.createElement("div", { "data-testid": "providers" }, children),
    }));

    const { generateMetadata: generateMetadataWithUrl } = await import("./layout");
    const metadata = await generateMetadataWithUrl();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.imageUrl).toBe("https://example.com/opengraph-image.png");
    expect(frame.button.action.url).toBe("https://example.com");
    expect(frame.button.action.splashImageUrl).toBe("https://example.com/splash.png");

    process.env.NEXT_PUBLIC_URL = originalEnv;
  });

  it("should fallback to localhost when NEXT_PUBLIC_URL is not set", async () => {
    const originalEnv = process.env.NEXT_PUBLIC_URL;
    delete process.env.NEXT_PUBLIC_URL;

    jest.resetModules();
    jest.mock("next/font/google", () => ({
      Geist: () => ({ variable: "--font-geist-sans", className: "geist-sans" }),
      Geist_Mono: () => ({ variable: "--font-geist-mono", className: "geist-mono" }),
    }));
    jest.mock("./globals.css", () => ({}), { virtual: true });
    jest.mock("./providers/providers", () => ({
      Providers: ({ children }: { children: React.ReactNode }) =>
        React.createElement("div", { "data-testid": "providers" }, children),
    }));

    const { generateMetadata: generateMetadataNoUrl } = await import("./layout");
    const metadata = await generateMetadataNoUrl();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.imageUrl).toBe("http://localhost:3000/opengraph-image.png");
    expect(frame.button.action.url).toBe("http://localhost:3000");

    process.env.NEXT_PUBLIC_URL = originalEnv;
  });

  it("should include splashBackgroundColor in frame config", async () => {
    const metadata = await generateMetadata();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.button.action.splashBackgroundColor).toBe("#000000");
  });

  it("should include splashImageUrl in frame config", async () => {
    const metadata = await generateMetadata();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.button.action.splashImageUrl).toBeDefined();
  });

  it("should include name in frame action config", async () => {
    const metadata = await generateMetadata();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.button.action.name).toBe("Privy Farcaster Miniapp Demo");
  });
});

describe("RootLayout", () => {
  function renderLayout(children: React.ReactNode): Document {
    const html = renderToString(
      React.createElement(RootLayout, null, children)
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc;
  }

  it("should render without crashing", () => {
    const doc = renderLayout(React.createElement("div", null, "Test Child"));

    expect(doc.body.textContent).toContain("Test Child");
  });

  it("should render with html element having lang=en", () => {
    const doc = renderLayout(React.createElement("div", null, "Content"));

    const htmlEl = doc.querySelector("html");
    expect(htmlEl?.getAttribute("lang")).toBe("en");
  });

  it("should render the Providers wrapper", () => {
    const doc = renderLayout(React.createElement("div", null, "Child Content"));

    const providers = doc.querySelector('[data-testid="providers"]');
    expect(providers).not.toBeNull();
  });

  it("should render children inside the Providers", () => {
    const doc = renderLayout(
      React.createElement("span", { "data-testid": "child" }, "Hello World")
    );

    const providers = doc.querySelector('[data-testid="providers"]');
    const child = providers?.querySelector('[data-testid="child"]');
    expect(child).not.toBeNull();
    expect(child?.textContent).toBe("Hello World");
  });

  it("should apply font variables to the body element", () => {
    const doc = renderLayout(React.createElement("div", null, "Content"));

    const body = doc.querySelector("body");
    const className = body?.getAttribute("class") || "";
    expect(className).toContain("--font-geist-sans");
    expect(className).toContain("--font-geist-mono");
  });

  it("should apply antialiased class to the body element", () => {
    const doc = renderLayout(React.createElement("div", null, "Content"));

    const body = doc.querySelector("body");
    const className = body?.getAttribute("class") || "";
    expect(className).toContain("antialiased");
  });

  it("should apply p-12 padding class to the body element", () => {
    const doc = renderLayout(React.createElement("div", null, "Content"));

    const body = doc.querySelector("body");
    const className = body?.getAttribute("class") || "";
    expect(className).toContain("p-12");
  });

  it("should render with correct HTML structure (html > body > providers > children)", () => {
    const doc = renderLayout(
      React.createElement("p", { "data-testid": "nested" }, "Nested Content")
    );

    const html = doc.querySelector("html");
    const body = html?.querySelector("body");
    const providers = body?.querySelector('[data-testid="providers"]');
    const nested = providers?.querySelector('[data-testid="nested"]');

    expect(html).not.toBeNull();
    expect(body).not.toBeNull();
    expect(providers).not.toBeNull();
    expect(nested).not.toBeNull();
    expect(nested?.textContent).toBe("Nested Content");
  });

  it("should render multiple children correctly", () => {
    const doc = renderLayout(
      React.createElement(React.Fragment, null, [
        React.createElement("h1", { key: "h1" }, "Header"),
        React.createElement("p", { key: "p" }, "Paragraph"),
        React.createElement("footer", { key: "footer" }, "Footer"),
      ])
    );

    expect(doc.body.textContent).toContain("Header");
    expect(doc.body.textContent).toContain("Paragraph");
    expect(doc.body.textContent).toContain("Footer");
  });

  it("should render with null children", () => {
    const doc = renderLayout(null);

    const body = doc.querySelector("body");
    expect(body).not.toBeNull();
  });
});
