import { test, expect } from "@playwright/test";

test("onboarding and explicit memory workflow", async ({ page }) => {
  await page.goto("/onboarding");
  await page.locator("#name").fill("Test Human");
  await page.locator("#context").fill("I am studying computer science and building independent projects.");
  await page.locator("#interests").fill("Research, interface design, and open-source software.");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.locator("#goals").fill("Build a useful local-first digital twin.");
  await page.locator("#values").fill("Privacy, intellectual honesty, and independence.");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("button", { name: "I balance stability with meaningful upside" }).click();
  await page.getByRole("button", { name: "Run a small experiment and learn" }).click();
  await page.getByRole("button", { name: "Be analytical and evidence-focused" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "This is what your twin knows." })).toBeVisible();
  await page.getByRole("button", { name: "Confirm and enter DigiTwin" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: /Test Human/ })).toBeVisible();
  await page.goto("/memories?new=1");
  await page.getByLabel("Title").fill("Open-source project");
  await page.getByLabel("Memory", { exact: true }).fill("I want every AI response to cite inspectable evidence.");
  await page.getByLabel("Category", { exact: true }).selectOption("project");
  await page.getByRole("button", { name: "Save memory" }).click();
  await expect(page.getByText("I want every AI response to cite inspectable evidence.")).toBeVisible();

  await page.getByLabel("Search memories").fill("inspectable");
  await expect(page.getByText("Open-source project", { exact: true })).toBeVisible();
  await page.goto("/profile");
  await expect(page.getByText("Explicit means explicit.")).toBeVisible();
  await expect(page.getByText(/Privacy, intellectual honesty/)).toBeVisible();
});


test("offline local AI is reported honestly", async ({ page }) => {
  await page.goto("/chat");
  await page.getByLabel("Message your twin").fill("What do you know about me?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".chat-error")).toContainText("Local AI is unavailable");
  await expect(page.locator(".chat-error")).toContainText("Start Ollama");
  await expect(page.locator(".message.user")).toContainText("What do you know about me?");
});

test("AI can be deferred and then configured locally", async ({ page }) => {
  await page.goto("/settings");
  await page.getByText("Set up later", { exact: true }).click();
  await page.getByRole("button", { name: "Save AI preference" }).click();
  await expect(page.getByRole("status")).toContainText("finish AI setup");
  await page.goto("/chat");
  await page.getByLabel("Message your twin").fill("Hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".chat-error")).toContainText("AI is not configured");
  await page.goto("/settings");
  await page.getByText("On this machine", { exact: true }).click();
  await expect(page.getByLabel("Model ID")).toHaveValue("gpt-oss:20b");
  await page.getByRole("button", { name: "Save AI preference" }).click();
  await expect(page.getByRole("status")).toContainText("Ollama settings saved");
});

test("mobile navigation reaches a real workflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Memory vault" }).click();
  await expect(page).toHaveURL("/memories");
  await expect(page.getByRole("heading", { name: "Memory vault" })).toBeVisible();
});
