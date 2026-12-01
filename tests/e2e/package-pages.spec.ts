import { expect, test, type Page } from "@playwright/test";

import { content, getPackagePage, packageById } from "@/lib/content";
import { todayInThailand } from "@/lib/content/dates";
import { detailPackagesIn, packageHomeIn, publicPackagesIn } from "@/lib/content/lookup";
import { benefitOptions, downloadMbps, packageDetailPath, priceLimits, shownBenefits } from "@/lib/content/package-facts";
import { formatNumber } from "@/lib/content/render";

import { blockThirdParty, settle } from "./support/network";

// Package pages (docs/renovation/R3-PACKAGE-PAGES.md): filters, sorting and
// comparison over the page's packages, and a page for each package.

const { ui } = content.site;
const today = todayInThailand();
// Every group of the page, in the page's order.
const broadbandGroups = getPackagePage("/broadband").sections.flatMap((section) => section.groups.map((group) => publicPackagesIn(content, group.category, group.group, today)));
const broadband = broadbandGroups.flat();

test.beforeEach(async ({ context, baseURL }) => {
  await blockThirdParty(context, baseURL!);
});

test.afterEach(async ({ page }) => {
  await settle(page);
});

const count = (shown: number, total: number) => ui.resultCount.th.replace("{shown}", String(shown)).replace("{total}", String(total));

/** Ids of the cards a visitor sees, in the order they appear on screen. */
function visibleCards(page: Page) {
  return page.locator("main [data-package]:visible").evaluateAll((cards) =>
    cards
      .map((card) => ({ id: (card as HTMLElement).dataset.package!, box: card.getBoundingClientRect() }))
      .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left)
      .map((card) => card.id),
  );
}

test("speed, price and benefit filters leave only matching packages, and clear again", async ({ page }) => {
  await page.goto("/broadband");
  const status = page.locator("[data-result-count]");
  await expect(status).toHaveText(count(broadband.length, broadband.length));

  const toggle = page.getByRole("button", { name: ui.findPackage.th, exact: true });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("button", { name: "1 Gbps", exact: true }).click();
  await expect(page.getByRole("button", { name: "1 Gbps", exact: true })).toHaveAttribute("aria-pressed", "true");
  const fast = broadband.filter((item) => downloadMbps(item) === 1000);
  await expect.poll(() => visibleCards(page)).toEqual(fast.map((item) => item.id));
  await expect(status).toHaveText(count(fast.length, broadband.length));

  await page.getByRole("button", { name: ui.clearFilters.th }).click();
  await expect(status).toHaveText(count(broadband.length, broadband.length));

  const limit = priceLimits(broadband)[0];
  await page.getByLabel(ui.filterPrice.th).selectOption(String(limit));
  await expect.poll(() => visibleCards(page)).toEqual(broadband.filter((item) => item.price.amount <= limit).map((item) => item.id));

  await page.getByLabel(ui.filterPrice.th).selectOption("");
  const [benefit] = benefitOptions(broadband);
  await page.getByLabel(ui.filterBenefit.th).selectOption(benefit);
  await expect.poll(() => visibleCards(page)).toEqual(broadband.filter((item) => item.benefits.includes(benefit)).map((item) => item.id));
});

test("a card leads with what the package gives, marks the recommended, and shows its price and key benefits", async ({ page }) => {
  const recommended = broadband.find((item) => content.featured.includes(item.id) && item.benefits.length > 0)!;
  const plain = broadband.find((item) => !content.featured.includes(item.id))!;
  await page.goto("/broadband");
  const card = page.locator(`[data-package="${recommended.id}"]`);
  const speed = recommended.speed!;
  await expect(card.locator('[data-row="figure"]')).toContainText(`${formatNumber(speed.download.value, "th")}/${formatNumber(speed.upload.value, "th")}`);
  await expect(card.locator(".tm-slip-mark")).toHaveText(ui.recommended.th);
  await expect(page.locator(`[data-package="${plain.id}"] .tm-slip-mark`)).toHaveCount(0);
  await expect(card.locator('[data-row="price"]')).toContainText(formatNumber(recommended.price.amount, "th"));
  await expect(card.locator('[data-row="price"]')).toContainText(ui.vatExcluded.th);
  // What the page shows is confirmed by the owner, so no price carries the note of an imported one.
  await expect(card.locator('[data-row="price"]')).not.toContainText(ui.unverifiedNote.th);
  const rowOrder = await card.locator(":scope > [data-row]").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-row")));
  expect(rowOrder).toEqual(["figure", "name", "price", "term", "benefits", "details", "stub"]);
  await expect(card.getByRole("link", { name: /^ถามแพ็กนี้ทาง LINE/ })).toHaveAttribute("href", content.site.contact.lineSales);
  await expect(card.getByRole("link", { name: ui.requestCallback.th })).toHaveAttribute("href", `/service?package=${recommended.id}#callback`);
  // A card shows four benefits at most (no package on the page has more just now).
  const withMoreBenefits = broadband.find((item) => shownBenefits(item).length > 4);
  if (withMoreBenefits) await expect(page.locator(`[data-package="${withMoreBenefits.id}"] [data-row="benefits"] li`)).toHaveCount(4);

  const benefits = card.locator('[data-row="benefits"] li');
  await expect(benefits).toHaveText(shownBenefits(recommended).slice(0, 4).map((id) => content.benefits[id].label.th));
  await benefits.last().scrollIntoViewIfNeeded();
  // Every one has its picture, and the picture arrived.
  await expect
    .poll(() => benefits.evaluateAll((items) => items.map((item) => item.querySelector("img")?.naturalWidth ?? 0).every((width) => width > 0)))
    .toBe(true);
});

test("at 390 × 844 broadband shows the first price before scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [prefix, locale] of [["", "th"], ["/en", "en"]] as const) {
    await page.goto(`${prefix}/broadband`);
    const toggle = page.getByRole("button", { name: ui.findPackage[locale], exact: true });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByLabel(ui.filterPrice[locale])).toBeHidden();
    const card = page.locator(`[data-package="${broadband[0].id}"]`);
    await expect(card.locator('[data-row="price"]')).toBeInViewport({ ratio: 1 });
    await expect(card.getByRole("link", { name: ui.requestCallback[locale] })).toHaveAttribute(
      "href",
      `${prefix}/service?package=${broadband[0].id}#callback`,
    );
  }
});

test("broadband answers its questions on the page and gives them to search engines", async ({ page }) => {
  const faq = getPackagePage("/broadband").faq!;
  for (const [prefix, locale] of [["", "th"], ["/en", "en"]] as const) {
    await page.goto(`${prefix}/broadband`);
    const section = page.locator("#faq");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(faq.heading[locale]);
    for (const item of faq.items) await expect(section.getByText(item.question[locale], { exact: true })).toBeVisible();
    // An answer opens with its question.
    await section.getByText(faq.items[0].question[locale], { exact: true }).click();
    await expect(section.getByText(faq.items[0].answer[locale], { exact: true })).toBeVisible();
    const nodes = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) => scripts.flatMap((script) => (JSON.parse(script.textContent ?? "{}")["@graph"] ?? []) as { "@type": string; mainEntity?: { name: string }[] }[]));
    expect(nodes.find((node) => node["@type"] === "FAQPage")?.mainEntity?.map((entry) => entry.name)).toEqual(faq.items.map((item) => item.question[locale]));
    expect(nodes.some((node) => node["@type"] === "BreadcrumbList")).toBe(true);
    await expect(section.getByRole("link", { name: content.pages.contact.hero.heading[locale], exact: true })).toHaveAttribute("href", `${prefix}/service`);
    await expect(section.getByRole("link", { name: content.pages.agent.hero.heading[locale], exact: true })).toHaveAttribute("href", `${prefix}/wifiService`);
  }
});

test("sorting reorders the cards on screen", async ({ page }) => {
  await page.goto("/broadband");
  const toggle = page.getByRole("button", { name: ui.findPackage.th, exact: true });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByLabel(ui.sortBy.th).selectOption("price-low");
  // Cards are reordered inside their own group; packages of one price keep the page's order.
  const sorted = (direction: 1 | -1) => broadbandGroups.flatMap((group) => [...group].sort((a, b) => direction * (a.price.amount - b.price.amount)).map((item) => item.id));
  await expect.poll(() => visibleCards(page)).toEqual(sorted(1));
  await page.getByLabel(ui.sortBy.th).selectOption("price-high");
  await expect.poll(() => visibleCards(page)).toEqual(sorted(-1));
  await page.getByLabel(ui.sortBy.th).selectOption("recommended");
  await expect.poll(() => visibleCards(page)).toEqual(broadband.map((item) => item.id));
});

test("a section left empty by the filters says so and keeps its anchor", async ({ page }) => {
  const doc = getPackagePage("/monthy");
  await page.goto("/monthy");
  const items = doc.sections.flatMap((section) => section.groups.flatMap((group) => publicPackagesIn(content, group.category, group.group, today)));
  await page.getByLabel(ui.filterPrice.th).selectOption(String(priceLimits(items)[0]));
  await expect(page.getByText(ui.noMatches.th).first()).toBeVisible();
  for (const section of doc.sections) await expect(page.locator(`section[id="${section.id}"]`)).toBeAttached();
});

test("two or three packages compare side by side, and no more than three", async ({ page }) => {
  await page.goto("/broadband");
  const pick = (id: string) => page.locator(`[data-package="${id}"]`).getByRole("checkbox", { name: new RegExp(ui.compareAdd.th) });
  await pick(broadband[0].id).check();
  await expect(page.getByText(ui.compareMore.th)).toBeVisible();
  await expect(page.getByRole("button", { name: ui.compareOpen.th, exact: true })).toBeDisabled();
  await pick(broadband[1].id).check();
  await pick(broadband[2].id).check();
  await expect(page.getByText(ui.compareChosen.th.replace("{count}", "3"))).toBeVisible();
  await expect(pick(broadband[3].id)).toBeDisabled();

  await page.getByRole("button", { name: ui.compareOpen.th, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: ui.compareOpen.th });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("columnheader")).toHaveText(broadband.slice(0, 3).map((item) => item.name.th));
  for (const item of broadband.slice(0, 3)) await expect(dialog).toContainText(formatNumber(item.price.amount, "th"));
  await expect(dialog.getByRole("link", { name: new RegExp(ui.packageDetails.th) }).first()).toHaveAttribute("href", packageDetailPath(broadband[0].id));
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: ui.compareClear.th, exact: true }).click();
  await expect(pick(broadband[0].id)).not.toBeChecked();
  await expect(page.getByRole("region", { name: ui.compareOpen.th })).toHaveCount(0);
});

test("comparison choices survive a detail visit and Back in both languages", async ({ page }) => {
  for (const [prefix, locale] of [["", "th"], ["/en", "en"]] as const) {
    await page.goto(`${prefix}/broadband`);
    const pick = (id: string) => page.locator(`[data-package="${id}"]`).getByRole("checkbox");
    for (const item of broadband.slice(0, 2)) await pick(item.id).check();
    await page.getByRole("button", { name: ui.compareOpen[locale], exact: true }).click();
    const dialog = page.getByRole("dialog", { name: ui.compareOpen[locale] });
    await dialog.getByRole("link", { name: new RegExp(ui.packageDetails[locale]) }).first().click();
    await expect(page).toHaveURL(`${prefix}${packageDetailPath(broadband[0].id)}`);
    await page.goBack();
    for (const item of broadband.slice(0, 2)) await expect(pick(item.id)).toBeChecked();
    await page.getByRole("button", { name: ui.compareOpen[locale], exact: true }).click();
    await expect(dialog.getByRole("columnheader")).toHaveText(broadband.slice(0, 2).map((item) => item.name[locale]));
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: ui.compareClear[locale], exact: true }).click();
    await page.reload();
    for (const item of broadband.slice(0, 2)) await expect(pick(item.id)).not.toBeChecked();
  }
});

test("each package has its own page, in both languages", async ({ page }) => {
  const item = packageById("fiber-1000-759");
  const home = packageHomeIn(content, item)!;
  await page.goto("/broadband");
  await page.locator(`[data-package="${item.id}"]`).getByRole("link", { name: new RegExp(ui.packageDetails.th) }).click();
  await expect(page).toHaveURL(packageDetailPath(item.id));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.name.th);
  await expect(page.locator("main")).toContainText(formatNumber(item.price.amount, "th"));
  // A price the owner confirmed: VAT is said beside it, and nothing says it may be out of date.
  const thaiPrice = page.locator("dl dd").filter({ hasText: ui.vatExcluded.th });
  await expect(thaiPrice).toHaveCount(1);
  await expect(thaiPrice).toContainText(formatNumber(item.price.amount, "th"));
  await expect(page.locator("main")).not.toContainText(ui.unverifiedNote.th);
  await expect(page.getByRole("navigation", { name: ui.breadcrumb.th }).getByRole("link", { name: home.pageTitle.th })).toHaveAttribute("href", `${home.path}#${home.hash}`);
  for (const note of home.notes) await expect(page.locator("[data-package-notes]")).toContainText(note.th);
  await expect(page.getByRole("link", { name: new RegExp(`^${home.cta.label.th}`) })).toHaveAttribute("href", content.site.contact.lineSales);
  await expect(page.getByRole("link", { name: ui.callSales.th })).toHaveAttribute("href", /^tel:/);

  await page.goto(`/en${packageDetailPath(item.id)}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.name.en);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const englishPrice = page.locator("dl dd").filter({ hasText: ui.vatExcluded.en });
  await expect(englishPrice).toHaveCount(1);
  await expect(englishPrice).toContainText(formatNumber(item.price.amount, "en"));
});

test("broadband details explain benefit choices before the full visible benefit list", async ({ page }) => {
  // Only a package that lets the buyer choose among benefits has this; none on the page does just now
  // (the imported ones are hidden), and the unit tests hold the description's order.
  const item = broadband.find((entry) => entry.conditions.length > 0 && shownBenefits(entry).length > 0)!;
  test.skip(!item, "no package on /broadband offers a choice of benefits");
  const ids = shownBenefits(item);
  for (const locale of ["th", "en"] as const) {
    await page.goto(`${locale === "en" ? "/en" : ""}${packageDetailPath(item.id)}`);
    const benefits = page.locator("[data-package-benefits]");
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      const description = await page.locator(selector).getAttribute("content");
      expect(description).toContain(item.conditions[0][locale]);
      expect(description!.indexOf(item.conditions[0][locale])).toBeLessThan(description!.indexOf(`${ui.benefits[locale]}:`));
    }
    const choice = benefits.getByText(item.conditions[0][locale], { exact: true });
    await expect(page.getByText(item.conditions[0][locale], { exact: true })).toHaveCount(1);
    await expect(choice).toBeVisible();
    await expect(benefits.locator("img")).toHaveCount(ids.length);
    for (const id of ids) await expect(benefits.getByText(content.benefits[id].label[locale], { exact: true })).toBeVisible();
    const choiceBox = await choice.boundingBox();
    const firstBenefitBox = await benefits.locator("img").first().boundingBox();
    expect(choiceBox!.y + choiceBox!.height).toBeLessThanOrEqual(firstBenefitBox!.y);
  }
});

test("broadband detail preloads only at the desktop layout and still displays on scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const prefix of ["", "/en"]) {
    await page.goto(`${prefix}/packages/net-500-499-24m`);
    const illustration = page.locator("main section img").first();
    await expect(illustration).toHaveAttribute("loading", "lazy");
    const preload = page.locator('link[rel="preload"][as="image"]');
    await expect(preload).toHaveCount(1);
    await expect(preload).toHaveAttribute("media", "(min-width: 1024px)");
    expect(await preload.evaluate((link) => matchMedia((link as HTMLLinkElement).media).matches)).toBe(false);
    expect(await preload.getAttribute("imagesrcset")).toBe(await illustration.getAttribute("srcset"));
    await illustration.scrollIntoViewIfNeeded();
    await expect.poll(() => illustration.evaluate((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0)).toBe(true);
    await page.setViewportSize({ width: 1280, height: 844 });
    expect(await preload.evaluate((link) => matchMedia((link as HTMLLinkElement).media).matches)).toBe(true);
    await page.setViewportSize({ width: 390, height: 844 });
  }
  // The existing-customer offer keeps its prior preload behavior.
  await page.goto("/packages/addon-cctv");
  await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1);
});

test("every package page renders, and hidden packages have none", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "the same pages as desktop");
  for (const item of detailPackagesIn(content, today)) {
    const response = await request.get(packageDetailPath(item.id));
    expect(response.status(), item.id).toBe(200);
  }
  const hidden = content.catalog.find((item) => item.review.status === "hidden")!;
  expect((await page.goto(packageDetailPath(hidden.id)))?.status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`${packageDetailPath(broadband[0].id)}</loc>`);
});

test("without JavaScript every package shows and nothing pretends to filter", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, locale: "th-TH" });
  await blockThirdParty(context, baseURL!);
  const page = await context.newPage();
  await page.goto("/broadband");
  await expect(page.getByRole("heading", { name: ui.findPackage.th })).toBeHidden();
  // The only box left is the call-back form's consent, which needs no script.
  await expect(page.getByRole("checkbox").and(page.locator(':not([name="consent"])'))).toHaveCount(0);
  await expect(page.locator("main [data-package]:visible")).toHaveCount(broadband.length);
  await settle(page);
  await context.close();
});
