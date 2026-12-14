import { expect, test } from "@playwright/test";

const viewports = [
  { width: 320, height: 800 },
  { width: 340, height: 800 },
  { width: 360, height: 800 },
];

for (const viewport of viewports) {
  test(`field-list remains responsive without horizontal overflow at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const panel = page.locator(".data-panel");
    const fieldList = panel.locator(".field-list");
    const items = fieldList.locator("li");

    await expect(panel).toBeVisible();
    await expect(items).toHaveCount(6);

    const documentWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    const panelDimensions = await panel.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    const listDimensions = await fieldList.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));

    expect(documentWidth).toBeLessThanOrEqual(viewport.width);
    expect(panelDimensions.scrollWidth).toBeLessThanOrEqual(
      panelDimensions.clientWidth,
    );
    expect(listDimensions.scrollWidth).toBeLessThanOrEqual(
      listDimensions.clientWidth,
    );

    const firstItem = await items.nth(0).boundingBox();
    expect(firstItem).not.toBeNull();

    for (let index = 1; index < 6; index += 1) {
      const item = await items.nth(index).boundingBox();
      expect(item).not.toBeNull();
      expect(Math.abs(item!.x - firstItem!.x)).toBeLessThanOrEqual(1);
    }
  });
}
