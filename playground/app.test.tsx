import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { version } from "../package.json";
import { App } from "./app";
import { componentGroups, componentUrl, sectionUrl, slug } from "./component-data";

afterEach(() => {
  window.history.replaceState(null, "", "#/playground");
  vi.restoreAllMocks();
});

it("links every component and opens its reference with a single live preview", async () => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const user = userEvent.setup();
  render(<App />);
  const navigation = within(screen.getByRole("navigation", { name: "Playground navigation" }));
  for (const group of componentGroups) {
    for (const component of group.components) {
      expect(navigation.getByRole("link", { name: component.name })).toBeInTheDocument();
    }
  }
  await user.click(navigation.getByRole("link", { name: "Button" }));
  expect(await screen.findByRole("heading", { name: "Button", level: 1 })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Usage" })).toBeInTheDocument();
  expect(screen.getByRole("table", { name: "Parameters" })).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { name: "Preview" })).toHaveLength(1);
  const examples = within(screen.getByRole("region", { name: "Examples" }));
  expect(examples.getByRole("heading", { name: "Action hierarchy" })).toBeInTheDocument();
  expect(examples.getByRole("button", { name: "Delete project" })).toHaveClass("bg-sato-danger");
  expect(examples.getByRole("region", { name: "Action hierarchy" }).querySelector("pre"))
    .toHaveTextContent('variant="danger"');
  expect(examples.queryByRole("combobox")).not.toBeInTheDocument();
  const contents = within(screen.getByRole("navigation", { name: "On this page" }));
  expect(contents.getByRole("link", { name: "Sizes and states" })).toHaveAttribute("href", "#/components/button#sizes-and-states");
  expect(screen.queryByRole("switch", { name: "Notifications" })).not.toBeInTheDocument();

  await user.click(navigation.getByRole("link", { name: "Sidebar" }));
  expect(await screen.findByRole("heading", { name: "Sidebar", level: 1 })).toBeInTheDocument();
  expect(screen.getByRole("navigation", { name: "Example sidebar" })).toBeInTheDocument();
  await user.click(navigation.getByRole("link", { name: "Colors" }));
  expect(await screen.findByRole("heading", { name: "Colors", level: 1 })).toBeInTheDocument();
});

it("keeps every reference in one category and renders its live preview", () => {
  window.history.replaceState(null, "", "#/playground");
  render(<App />);
  const main = within(screen.getByRole("main"));
  const navigation = within(screen.getByRole("navigation", { name: "Playground navigation" }));

  const names = componentGroups.flatMap(({ components }) => components.map(({ name }) => name));
  expect(new Set(names.map(componentUrl)).size).toBe(names.length);

  function visit(hash: string) {
    act(() => {
      window.history.replaceState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  for (const group of componentGroups) {
    const overview = navigation.getAllByRole("link", { name: "Overview" })
      .find((link) => link.getAttribute("href") === sectionUrl(group.name));
    expect(overview).toBeDefined();
    const branch = within(overview!.closest("ul")!);

    visit("#/playground");
    expect(main.queryByRole("group", { name: "Preview settings" })).not.toBeInTheDocument();
    const landingCategory = document.getElementById(slug(group.name));
    expect(landingCategory).not.toBeNull();
    for (const { name } of group.components) {
      expect(navigation.getByRole("link", { name })).toBe(branch.getByRole("link", { name }));
      expect(within(landingCategory!).getByRole("link", { name })).toBeInTheDocument();
    }

    visit(sectionUrl(group.name));
    const reference = main.getByRole("region", { name: "Component reference" });
    expect(within(reference).getAllByRole("link")).toHaveLength(group.components.length);
    for (const { name } of group.components) {
      expect(within(reference).getByRole("link", { name })).toHaveAttribute("href", componentUrl(name));
    }

    for (const { name } of group.components) {
      visit(componentUrl(name));
      expect(main.getByRole("heading", { level: 1, name })).toBeInTheDocument();
      expect(main.getAllByRole("heading", { name: "Preview" })).toHaveLength(1);
      const examples = within(main.getByRole("region", { name: "Examples" }));
      expect(examples.getAllByRole("heading", { level: 3 }).length).toBeGreaterThan(0);
      expect(examples.getAllByRole("button", { name: /copy/i }).length).toBeGreaterThan(0);
    }
  }

  visit("#/sidebar");
  expect(main.getByRole("heading", { level: 1, name: "Sidebar" })).toBeInTheDocument();
  visit("#/sections/navigation-and-display");
  expect(main.getByRole("heading", { level: 1, name: "Navigation" })).toBeInTheDocument();
});

it("lets readers trigger every toast tone from the examples", async () => {
  window.history.replaceState(null, "", "#/components/toast");
  const user = userEvent.setup();
  render(<App />);
  const tones = within(screen.getByRole("region", { name: "Notification tones" }));
  for (const [tone, title] of [
    ["Neutral", "Project updated"],
    ["Info", "New version available"],
    ["Success", "Project saved"],
    ["Warning", "Your session expires soon"],
    ["Error", "Project could not be saved"],
  ]) {
    await user.click(tones.getByRole("button", { name: tone }));
    const toast = await screen.findByRole("dialog", { name: title });
    await user.click(within(toast).getByRole("button", { name: "Dismiss notification" }));
  }
  expect(screen.getByRole("region", { name: "Anchored notification with an action" })).toBeInTheDocument();
});

it("opens the mobile navigation sheet with the package version", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open navigation" }));
  const sheet = await screen.findByRole("dialog", { name: "Navigation" });
  expect(within(sheet).getByRole("navigation", { name: "Playground navigation" })).toBeInTheDocument();
  expect(within(sheet).getByText(`v${version}`)).toBeInTheDocument();
});

it("links each project guide from the root sidebar", async () => {
  const user = userEvent.setup();
  render(<App />);
  const navigation = within(screen.getByRole("navigation", { name: "Playground navigation" }));
  const main = within(screen.getByRole("main"));

  for (const [name, heading] of [
    ["Installation", "Install the package"],
    ["CLI", "Build and package"],
    ["Changelog", "0.1.0 · 2026-12-15"],
    ["Licensing", "MIT License"],
  ]) {
    const entry = navigation.getByRole("link", { name });
    await user.click(entry);
    expect(await main.findByRole("heading", { name, level: 1 })).toBeInTheDocument();
    expect(main.getByRole("heading", { name: heading, level: 2 })).toBeInTheDocument();
    expect(entry).toHaveAttribute("aria-current", "page");
  }
});
