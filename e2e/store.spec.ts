import { test, expect, type Page } from "@playwright/test";
const btn = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const add = async (page: Page) => {
  await page.goto("/");
  await page
    .locator("article")
    .first()
    .getByText("Add", { exact: false })
    .last()
    .click();
  await page.locator(".bagLink").click();
};
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  page.on("console", (m) => {
    if (m.type() === "error") throw new Error(m.text());
  });
});
test("moving a line saves it once, survives refresh and supports undo", async ({
  page,
}) => {
  await add(page);
  await btn(page, "Move to wishlist").click();
  await expect(page.locator(".empty")).toBeVisible();
  await btn(page, "Undo").click();
  await expect(page.locator(".total")).toContainText("₹648");
  await btn(page, "Move to wishlist").click();
  await page.getByText("Browse prints").click();
  await page.reload();
  await btn(page, "Saved prints").click();
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).toContainText("Solar Drift");
  await page.locator("article .primary").click();
  await page.locator(".bagLink").click();
  await btn(page, "Move to wishlist").click();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("saved")!)),
  ).toEqual([1]);
});
test("expand terms, copy and paste a coupon", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await add(page);
  await page.locator(".couponLink a").click();
  const terms = page.locator(".terms").first();
  await terms.locator("summary").press("Enter");
  await expect(terms.locator("ul")).toContainText("excluding delivery");
  await terms.locator("summary").press("Enter");
  await expect(terms.locator("ul")).toBeHidden();
  await btn(page, "Copy FIRST100").click();
  const value = await page.evaluate(() => navigator.clipboard.readText());
  expect(value).toBe("FIRST100");
  await page.getByLabel("Coupon code").fill(value);
  await btn(page, "Apply").click();
  await expect(page.locator(".total")).toContainText("₹548");
});
test("denied clipboard access selects the code for manual copying", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await add(page);
  await page.locator(".couponLink a").click();
  await btn(page, "Copy ART15").click();
  await expect(page.getByLabel("Coupon code")).toBeFocused();
  await expect(page.getByLabel("Coupon code")).toHaveValue("ART15");
  await btn(page, "Apply").click();
  await expect(page.getByRole("alert")).toContainText("unlock");
});
test("saved cards require fresh CVV and chosen slot survives receipt reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await add(page);
  await page.getByText("Checkout", { exact: true }).click();
  const date = page.getByLabel("Delivery date");
  await date.selectOption({ index: 2 });
  const day = await date.inputValue();
  await btn(page, "4 pm – 8 pm").click();
  await page.getByText("Card", { exact: true }).click();
  await btn(page, "Visa •••• 4261").click();
  const pay = page.locator(".paybar button");
  await expect(pay).toBeDisabled();
  await page.getByLabel("Demo CVV").fill("789");
  await expect(pay).toBeEnabled();
  await btn(page, "Mastercard •••• 8032").click();
  await expect(pay).toBeDisabled();
  await page.getByLabel("Demo CVV").fill("765");
  await pay.click();
  await expect(page.locator(".receipt")).toContainText("Mastercard •••• 8032");
  await page.reload();
  await expect(page.locator(".success>p")).toContainText(
    day + " · 4 pm – 8 pm IST",
  );
  expect(await page.evaluate(() => localStorage.getItem("lastMethod"))).toBe(
    "Card",
  );
  await add(page);
  await page.getByText("Checkout", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Card" })).toBeChecked();
  await expect(page.getByPlaceholder("123", { exact: true })).toHaveValue("");
  await expect(pay).toBeDisabled();
});
test("remembered COD falls back to UPI if order is too large", async ({
  page,
}) => {
  await add(page);
  await page.getByText("Checkout", { exact: true }).click();
  await page.getByText("Cash on delivery", { exact: true }).click();
  await page.locator(".paybar button").click();
  await expect(page.locator(".receipt")).toBeVisible();
  await add(page);
  for (let i = 0; i < 8; i++) await btn(page, "Increase Solar Drift").click();
  await page.getByText("Checkout", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "UPI" })).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Cash on delivery" }),
  ).toBeDisabled();
});
test("hover waits before cycling, resets on exit and supports manual views", async ({
  page,
}) => {
  await page.goto("/");
  const gallery = page.locator("[data-view]").first();
  await expect(page.locator("[data-view]")).toHaveCount(16);
  await gallery.hover();
  await page.waitForTimeout(1750);
  await expect(gallery).toHaveAttribute("data-view", "front");
  await expect(gallery).toHaveAttribute("data-view", "room", { timeout: 1800 });
  await expect(gallery).toHaveAttribute("data-view", "desk", { timeout: 3500 });
  await page.mouse.move(0, 0);
  await expect(gallery).toHaveAttribute("data-view", "front");
  await gallery.press("ArrowLeft");
  await expect(gallery).toHaveAttribute("data-view", "desk");
  await gallery.press("Enter");
  await expect(gallery).toHaveAttribute("data-view", "front");
});
test("reduced motion disables automatic cycling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const gallery = page.locator("[data-view]").first();
  await gallery.hover();
  await page.waitForTimeout(2800);
  await expect(gallery).toHaveAttribute("data-view", "front");
  await gallery.click();
  await expect(gallery).toHaveAttribute("data-view", "room");
});
test.describe("mobile gallery", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });
  test("tap and horizontal swipe change only the active print", async ({
    page,
  }) => {
    await page.goto("/");
    const galleries = page.locator("[data-view]");
    const first = galleries.first();
    await first.tap();
    await expect(first).toHaveAttribute("data-view", "room");
    const box = (await first.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    for (const [i, type] of (
      ["touchStart", "touchMove", "touchEnd"] as const
    ).entries()) {
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          i === 2 ? [] : [{ x: box.x + 110 - i * 80, y: box.y + 90 }],
      });
    }
    await expect(first).toHaveAttribute("data-view", "desk");
    await expect(galleries.nth(1)).toHaveAttribute("data-view", "front");
    await expect(page.locator(".bagLink b")).toHaveText("0");
  });
});
test("undo restores an item and its newly eligible coupon", async ({
  page,
}) => {
  await page.goto("/");
  const buttons = page.locator("article .primary");
  await buttons.first().click();
  await buttons.nth(1).click();
  await page.locator(".bagLink").click();
  await page.locator(".couponLink a").click();
  await page.locator(".offer .primary").first().click();
  await expect(page.locator(".couponLink")).toContainText("ART15");
  const total = await page.locator(".total span").innerText();
  await btn(page, "Remove Kyoto").click();
  await expect(page.locator(".couponLink")).toContainText("Apply coupon");
  await expect(btn(page, "Undo")).toBeVisible({ timeout: 1800 });
  await btn(page, "Undo").click();
  await expect(page.locator(".couponLink")).toContainText("ART15");
  await expect(page.locator(".total span")).toHaveText(total);
});
test("catalogue filters, search, saved and sorting", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(16);
  await page.getByLabel("Sort prints").selectOption("low");
  await expect(cards.first()).toContainText("Play More");
  await page.getByLabel("Sort prints").selectOption("high");
  await expect(cards.first()).toContainText("Orbit");
  await page.getByLabel("Sort prints").selectOption("discount");
  await expect(cards.first()).toContainText("Jaipur");
  await btn(page, "Travel").click();
  await expect(cards).toHaveCount(4);
  await btn(page, "Save Jaipur").click();
  await page.reload();
  await btn(page, "Saved prints").click();
  await expect(cards).toHaveCount(1);
  await page.getByLabel("Search prints").fill("xyz");
  await expect(page.locator(".empty")).toBeVisible();
  await btn(page, "Show all prints").click();
  await expect(cards).toHaveCount(16);
});
test("persist, edit, redeem, revoke and remove", async ({ page }) => {
  await add(page);
  await page.reload();
  await expect(page.locator(".total")).toContainText("₹648");
  await page.locator(".edit select").selectOption("A3");
  await expect(page.locator(".total")).toContainText("₹947.50");
  await btn(page, "Increase Solar Drift").click();
  await page.locator(".couponLink a").click();
  const input = page.getByLabel("Coupon code");
  await input.fill("nonsense");
  await btn(page, "Apply").click();
  await expect(page.getByRole("alert")).toContainText("recognise");
  await input.fill("COLLECT25");
  await btn(page, "Apply").click();
  await expect(page.getByRole("alert")).toContainText("unlock");
  await input.fill(" art15 ");
  await btn(page, "Apply").click();
  await expect(page.locator(".total")).toContainText("₹1,527.45");
  await page.reload();
  await expect(page.locator(".total")).toContainText("₹1,527.45");
  await btn(page, "Decrease Solar Drift").click();
  await expect(page.locator(".couponLink")).toContainText("Apply coupon");
  await btn(page, "Remove Solar Drift").click();
  await expect(page.locator(".empty")).toBeVisible();
  await btn(page, "Undo").click();
  await expect(page.locator(".total")).toContainText("₹947.50");
});
for (const method of ["Card", "UPI", "Cash on delivery", "Net banking"]) {
  test(method + " checkout", async ({ page }) => {
    await add(page);
    await page.getByText("Checkout", { exact: true }).click();
    const pay = page.locator(".paybar button");
    await expect(pay).toBeDisabled();
    await page.getByText(method, { exact: true }).click();
    if (method === "Card") {
      await btn(page, "Mastercard").click();
      await page.getByPlaceholder("MM/YY").fill("1201");
      await page.getByPlaceholder("123", { exact: true }).fill("123");
      await page.getByPlaceholder("Demo Shopper").fill("Tester");
      await expect(pay).toBeDisabled();
      await page.getByPlaceholder("MM/YY").fill("1235");
    }
    if (method === "UPI") {
      const upi = page.getByPlaceholder("demo@upi");
      await upi.fill("fail@upi");
      await pay.click();
      await expect(page.getByRole("alert")).toContainText("declined");
      await upi.fill("demo@upi");
    }
    if (method === "Net banking") await btn(page, "Axis Bank").click();
    await expect(pay).toContainText("₹648");
    await pay.dblclick();
    await expect(page.locator(".processing")).toBeVisible();
    await expect(page.locator(".receipt")).toContainText("₹648");
    await page.reload();
    await expect(page.locator(".receipt")).toContainText("₹648");
    await page.getByText("Continue shopping").click();
    await expect(page.locator(".bagLink")).toContainText("0");
    await page.goto("/#/checkout");
    await expect(page.locator(".empty")).toBeVisible();
  });
}
for (const width of [360, 1280]) {
  test(
    "address actions share a row and coupon savings match at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await add(page);
      const coupon = page.locator(".couponLink a");
      await expect(coupon).toBeInViewport();
      await expect(coupon).toContainText("Save up to ₹100");
      await coupon.click();
      await btn(page, "Save ₹100").click();
      await expect(coupon).toContainText("You saved ₹100");
      await btn(page, "Remove").click();
      await expect(coupon).toContainText("Apply coupon");
      await page.getByText("Checkout", { exact: true }).click();
      await btn(page, "Change").click();
      const save = btn(page, "Save address"),
        cancel = btn(page, "Cancel");
      const a = await save.boundingBox(),
        b = await cancel.boundingBox();
      expect(a!.y).toBe(b!.y);
      expect(a!.height).toBe(b!.height);
      expect(a!.x + a!.width).toBeLessThanOrEqual(width);
      if (width === 360)
        expect(a!.y + a!.height).toBeLessThan(
          (await page.locator(".paybar").boundingBox())!.y,
        );
      await page.getByLabel("Full name").fill("Test Change");
      await cancel.click();
      await expect(page.locator(".address")).toContainText("Aarav Shah");
      await btn(page, "Change").click();
      await page.getByLabel("Full name").fill("Test Change");
      await save.click();
      await expect(page.locator(".address")).toContainText("Test Change");
    },
  );
}
test("the press shows the selected print and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await add(page);
  await page.getByText("Checkout", { exact: true }).click();
  await btn(page, "PhonePe").click();
  await page.locator(".paybar button").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("₹648");
  await expect(dialog.locator(".paperSheet")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(dialog.locator(".print")).toHaveAttribute(
    "aria-label",
    "Solar Drift print",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await expect(page.locator(".proof .print")).toHaveAttribute(
    "aria-label",
    "Solar Drift print",
  );
  await expect(page.locator(".stamp")).toBeVisible();
});
test("large order, address errors and switching addresses", async ({
  page,
}) => {
  await add(page);
  for (let i = 0; i < 8; i++) await btn(page, "Increase Solar Drift").click();
  await page.getByText("Checkout", { exact: true }).click();
  await expect(
    page.getByRole("radio", { name: "Cash on delivery" }),
  ).toBeDisabled();
  await btn(page, "PhonePe").click();
  await btn(page, "+ Add address").click();
  await expect(page.locator(".paybar button")).toBeDisabled();
  await btn(page, "Save address").click();
  await expect(page.locator(".error").first()).toBeVisible();
  const fields = page.locator(".address input");
  for (const [i, value] of [
    "Test User",
    "9000000001",
    "Demo street",
    "Pune",
    "Maharashtra",
    "411001",
  ].entries())
    await fields.nth(i).fill(value);
  await btn(page, "Save address").click();
  await expect(page.locator(".address")).toContainText("Test User");
  await page.getByLabel("Saved addresses").selectOption("0");
  await expect(page.locator(".address")).toContainText("Aarav");
});
for (const width of [360, 390, 430, 768, 1024, 1440]) {
  test("five screens fit " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    async function check() {
      await expect(page.locator("footer")).toBeInViewport();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
    await page.goto("/");
    await page.waitForSelector("article");
    await check();
    await page
      .locator("article")
      .first()
      .getByRole("button", { name: /Add/ })
      .click();
    await page.locator(".bagLink").click();
    await check();
    await page.locator(".couponLink a").click();
    await check();
    await btn(page, "Save ₹100").click();
    await page.getByText("Checkout", { exact: true }).click();
    await check();
    await btn(page, "Google Pay").click();
    await page.locator(".paybar button").click();
    await page.waitForSelector(".receipt");
    await check();
  });
}
