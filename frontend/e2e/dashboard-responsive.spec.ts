
import { expect, test } from "@playwright/test";

const viewports = [
  { width: 320, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`dashboard remains usable at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Engineering overview.",
      }),
    ).toBeVisible();

    const navigation = page.getByRole("navigation", {
      name: "Primary navigation",
    });

    await expect(navigation).toBeVisible();

    const sectionIds = [
      "overview",
      "tasks",
      "runs",
      "evaluation",
      "failures",
      "artifacts",
      "verification",
    ];

    for (const id of sectionIds) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }

    const dimensions = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
    }));

    expect(dimensions.documentWidth).toBeLessThanOrEqual(
      dimensions.viewportWidth,
    );
  });
}
