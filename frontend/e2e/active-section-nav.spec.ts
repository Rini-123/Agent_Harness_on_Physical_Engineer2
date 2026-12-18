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
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");

      const navigation = page.getByRole("navigation", {
        name: "Primary navigation",
      });

      const overviewLink = navigation.locator('a[href="#overview"]');
      const tasksLink = navigation.locator('a[href="#tasks"]');

      await overviewLink.click();

      await expect(overviewLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      await tasksLink.click();

      await expect(tasksLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      // Verify scrolling from Overview activates Tasks.
      await overviewLink.click();

      await expect(overviewLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      const tasksPosition = await page
        .locator("#tasks")
        .evaluate((section) => section.getBoundingClientRect().top);

      const activationOffset = Math.min(
        100,
        Math.round(viewport.height * 0.1),
      );

      const desiredScrollDistance = Math.max(
        0,
        Math.round(tasksPosition - activationOffset),
      );

      // Avoid triggering document-end activation during this check.
      const maxSafeScrollDistance = await page.evaluate(
        () =>
          Math.max(
            0,
            document.documentElement.scrollHeight -
              window.innerHeight -
              100,
          ),
      );

      const scrollDistance = Math.min(
        desiredScrollDistance,
        maxSafeScrollDistance,
      );

      await page.mouse.wheel(0, scrollDistance);

      await expect(tasksLink).toHaveAttribute(
        "aria-current",
        "location",
      );

      const artifactsLink = navigation.locator(
        'a[href="#artifacts"]',
      );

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

test("dashboard navigation supports keyboard interaction and visible focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const navigation = page.getByRole("navigation", {
    name: "Primary navigation",
  });

  const overviewLink = navigation.locator('a[href="#overview"]');
  const tasksLink = navigation.locator('a[href="#tasks"]');

  const brandLink = page.getByRole("link", {
    name: "PLE Vanguard home",
  });

  await page.keyboard.press("Tab");
  await expect(brandLink).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(overviewLink).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(tasksLink).toBeFocused();

  const focusStyles = await tasksLink.evaluate((element) => {
    const styles = window.getComputedStyle(element);
    return {
      outlineStyle: styles.outlineStyle,
      outlineWidth: styles.outlineWidth,
    };
  });

  expect(focusStyles.outlineStyle).not.toBe("none");
  expect(focusStyles.outlineWidth).not.toBe("0px");

  await page.keyboard.press("Enter");

  await expect(tasksLink).toHaveAttribute(
    "aria-current",
    "location",
  );
});
