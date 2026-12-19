import { expect, test } from "@playwright/test";

test("experiment details dialog supports keyboard focus management", async ({
  page,
}) => {
  await page.goto("/experiments");

  const trigger = page.getByRole("button", {
    name: "View details for EXP-101",
  });

  await expect(trigger).toBeVisible();
  await trigger.click();

  const dialog = page.getByRole("dialog", {
    name: "Vision baseline",
  });

  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  await expect(dialog).toHaveAttribute(
    "aria-describedby",
    "experiment-details-description",
  );
  await expect(
    page.locator("#experiment-details-description"),
  ).toBeVisible();

  const closeButton = dialog.getByRole("button", {
    name: "Close experiment details",
  });

  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Escape");

  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});
