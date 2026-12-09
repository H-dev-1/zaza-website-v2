import { test, expect, type Page } from "@playwright/test";

const BOOKING_EMAIL = "reservations@ayarestaurant.co.uk";
const PHONE = "tel:01924565075";

// Fail any test that logs a page error or console error.
const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
};

test.describe("Aya website", () => {
  test("page loads with title, description and favicon", async ({
    page,
    request,
  }) => {
    const errors = trackErrors(page);
    await page.goto("/");

    await expect(page).toHaveTitle(
      "Aya Restaurant | Turkish Cuisine in Wakefield"
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /80 Kirkgate, Wakefield/
    );
    await expect(
      page.getByRole("heading", { level: 1, name: /Turkish cuisine/ })
    ).toBeVisible();

    const icon = await page.locator('link[rel="icon"]').getAttribute("href");
    expect(icon).toBeTruthy();
    const iconRes = await request.get(icon!);
    expect(iconRes.ok()).toBe(true);
    expect(iconRes.headers()["content-type"]).toContain("image/");

    expect(errors).toEqual([]);
  });

  test("contact details are correct and consistent", async ({ page }) => {
    await page.goto("/");
    const body = await page.locator("body").innerText();

    expect(body).toContain(BOOKING_EMAIL);
    expect(body).not.toMatch(/ayarestaurant\.com\b/);
    expect(body).toContain("mains and desserts");

    for (const a of await page.locator('a[href^="mailto:"]').all()) {
      expect(await a.getAttribute("href")).toMatch(/@ayarestaurant\.co\.uk$/);
    }
    for (const a of await page.locator('a[href^="tel:"]').all()) {
      expect(await a.getAttribute("href")).toBe(PHONE);
    }
  });

  test("no dead links", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("a")
      .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    for (const href of hrefs) {
      expect(href, "link without a destination").toBeTruthy();
      expect(href, "placeholder link").not.toBe("#");
    }
  });

  test("footer social icons are labelled", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(
      footer.getByRole("link", { name: "Get directions on Google Maps" })
    ).toBeVisible();
    await expect(
      footer.getByRole("link", { name: "Aya on Instagram" })
    ).toBeVisible();
    await expect(footer.locator(".fa-facebook-f")).toHaveCount(0);
  });

  test("menu PDFs are served", async ({ page, request }) => {
    await page.goto("/");
    const pdfLinks = await page
      .locator('a[href$=".pdf"]')
      .evaluateAll((as) => [
        ...new Set(as.map((a) => a.getAttribute("href")!)),
      ]);
    expect(pdfLinks.length).toBeGreaterThanOrEqual(2);

    for (const href of pdfLinks) {
      const res = await request.get(href);
      expect(res.ok(), href).toBe(true);
      expect(res.headers()["content-type"], href).toContain("application/pdf");
    }
  });

  test("navigation links jump to their sections", async ({ page, isMobile }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Toggle navigation" });

    for (const [name, id] of [
      ["About us", "aboutUs"],
      ["Menu", "menu"],
      ["Reservations", "reservations"],
    ] as const) {
      if (isMobile) await toggle.click();
      await page.getByRole("navigation").getByRole("link", { name }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });
});

test.describe("mobile menu", () => {
  test.skip(({ isMobile }) => !isMobile, "burger menu is mobile-only");

  test("burger opens the menu and a link closes it", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation");
    const menuLink = nav.getByRole("link", { name: "Menu" });
    const toggle = page.getByRole("button", { name: "Toggle navigation" });

    await expect(toggle).toBeVisible();
    await expect(menuLink).toBeHidden();

    await toggle.click();
    await expect(menuLink).toBeVisible();
    await expect(nav.getByRole("link", { name: "Book a table" })).toHaveAttribute(
      "href",
      PHONE
    );

    await menuLink.click();
    await expect(menuLink).toBeHidden();
  });
});
