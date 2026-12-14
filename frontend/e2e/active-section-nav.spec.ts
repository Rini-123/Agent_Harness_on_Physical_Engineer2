import { expect, test } from "@playwright/test";

const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test("active navigation moves from Overview through Tasks to Artifacts at " + viewport.width + "px", async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const navigation = page.getByRole("navigation", {
      name: "Primary navigation",
    });
    const overviewLink = navigation.locator('a[href="#overview"]');
    await overviewLink.click();
    await expect(overviewLink).toHaveAttribute("aria-current", "location");

    const tasksLink = navigation.locator('a[href="#tasks"]');
    const maximumScroll = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    if (maximumScroll > 600) {
      await page.mouse.wheel(0, 600);
    } else {
      // Short layouts cannot scroll far enough to move Tasks to the activation line.
      await tasksLink.click();
    }
    await expect(tasksLink).toHaveAttribute("aria-current", "location");

    const artifactsLink = navigation.locator('a[href="#artifacts"]');
    await artifactsLink.click();
    await page.mouse.wheel(0, 10_000);
    await expect(navigation.locator('[aria-current="location"]')).toHaveCount(1);
    await expect(artifactsLink).toHaveAttribute("aria-current", "location");
  });
}
