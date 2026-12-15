import { expect, test } from "@playwright/test";

const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(
    "active navigation works across dashboard sections at " +
      viewport.width +
      "px",
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const navigation = page.getByRole("navigation", {
        name: "Primary navigation",
      });

      const overviewLink = navigation.locator('a[href="#overview"]');

      await overviewLink.click();

      await expect(overviewLink).toHaveAttribute(
        "aria-current",
        "location",
      );
      const tasksLink = navigation.locator('a[href="#tasks"]');

      await tasksLink.click();

      await expect(tasksLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      const artifactsLink = navigation.locator('a[href="#artifacts"]');

      await artifactsLink.click();

      await expect(artifactsLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      const verificationLink = navigation.locator(
        'a[href="#verification"]',
      );

      await verificationLink.click();

      await expect(verificationLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      await page.mouse.wheel(0, 10_000);

      await expect(
        navigation.locator('[aria-current="location"]'),
      ).toHaveCount(1);

      await expect(verificationLink).toHaveAttribute(
        "aria-current",
        "location",
      );
    },
  );
}
