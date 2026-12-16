import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const screenshotDir = process.env.PORTFOLIO_SCREENSHOTS;

async function screenshot(page, browser, name) {
    if (!screenshotDir) return;
    await mkdir(screenshotDir, { recursive: true });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path: join(screenshotDir, `${browser}-${name}.png`), animations: 'disabled'});
}

async function navigate(page, label) {
    const menu = page.getByRole('button', { name: 'Open menu' });
    const mobile = await menu.isVisible();
    if (mobile) await menu.tap();
    const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', {name: label});
    if (mobile) await link.tap();
    else await link.click();
    await expect(page.locator('#site-navigation a[aria-current="page"]')).toHaveText(label);
}

async function assertNoOverflow(page) {
    await expect.poll(() => page.evaluate(() =>
        document.documentElement.scrollWidth <= document.documentElement.clientWidth
    )).toBe(true);
    const welcome = await page.locator('.welcome-displayer').boundingBox();
    const header = await page.locator('header').boundingBox();
    expect(welcome.y + welcome.height).toBeLessThanOrEqual(header.y + header.height + 1);
}

test('clicks through all pages, project dialogs, and course links', async ({ page, context }, info) => {
    const pageErrors = [];
    const failedAssets = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('response', (response) => {
        if (response.url().startsWith('http://127.0.0.1:4173') && response.status() >= 400) {
            failedAssets.push(response.url());
        }
    });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Magnus E. Bennett' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Welcome to my portfolio.' })).toBeVisible();
    await expect(page.getByText('Software developer based in Copenhagen')).toBeVisible();
    await expect(page.getByRole('img', { name: 'Self Portrait' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'My timeline' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/magn3144/');
    await assertNoOverflow(page);
    await screenshot(page, info.project.name, 'home');

    if (info.project.name === 'phone') {
        await page.getByRole('button', { name: 'Open menu' }).click();
        await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
    }

    await navigate(page, 'Projects');
    await expect(page).toHaveURL(/projects\.html$/);
    await expect(page.getByRole('heading', {name: 'ML / Data'})).toBeVisible();
    await expect(page.locator('.project-item')).toHaveCount(12);
    await assertNoOverflow(page);

    const cards = page.locator('.project-item');
    for (let i = 0; i < await cards.count(); i++) {
        const card = cards.nth(i);
        await card.scrollIntoViewIfNeeded();
        await expect.poll(() => card.locator('img').evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
        if (info.project.name === 'phone') await card.tap();
        else await card.click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole('heading')).toHaveText(await card.getAttribute('aria-label'));
        if (i === 0) {
            await expect(dialog.getByRole('link', {name: 'Self-play training code'})).toHaveAttribute('href', 'https://github.com/magn3144/alpha-STP');
            await expect(dialog.getByRole('link', {name: 'Tree-search prover code'})).toHaveAttribute('href', 'https://github.com/magn3144/delta-proof');
            await screenshot(page, info.project.name, 'project-detail');
            await page.keyboard.press('Escape');
        } else if (i === 1) {
            await page.mouse.click(1, 1);
        } else {
            await dialog.getByRole('button', {name: 'Close project'}).click();
        }
        await expect(dialog).toHaveCount(0);
        await expect(card).toBeFocused();
    }
    await page.getByRole('heading', {name: 'ML / Data'}).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.project-category-header').offsetTop - 34));
    await screenshot(page, info.project.name, 'projects');

    await navigate(page, 'Courses');
    await expect(page).toHaveURL(/courses_grades\.html$/);
    await expect(page.locator('#course-grid .course-row')).toHaveCount(38);
    await assertNoOverflow(page);
    const course = page.getByRole('link', {name: /Discrete Mathematics/});
    await context.route('https://kurser.dtu.dk/**', (route) => route.fulfill({body: 'DTU link target verified'}));
    const [external] = await Promise.all([context.waitForEvent('page'), course.click()]);
    await expect(external).toHaveURL('https://kurser.dtu.dk/course/01017');
    await external.close();
    await page.getByText('Course Name', {exact: true}).scrollIntoViewIfNeeded();
    await screenshot(page, info.project.name, 'courses');
    await navigate(page, 'Home');
    await expect(page).toHaveURL(/index\.html$/);
    expect(pageErrors).toEqual([]);
    expect(failedAssets).toEqual([]);
});

test('keeps content inside the viewport from small phones to ultrawide desktops', async ({ page }) => {
    for (const width of [320, 390, 430, 640, 641, 768, 1024, 1440, 1920, 2560]) {
        await page.setViewportSize({width, height: 850});
        for (const path of ['/', '/projects.html', '/courses_grades.html']) {
            await page.goto(path);
            await expect(page.getByRole('heading', { name: 'Magnus E. Bennett' })).toBeVisible();
            await assertNoOverflow(page);
        }
    }
});

test('opens the thesis from the homepage link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'View my master’s thesis project' }).click();
    await expect(page).toHaveURL(/projects\.html#master-thesis$/);
    const card = page.getByRole('button', { name: 'Master’s Thesis: LLM Theorem Proving in Lean' });
    await expect(card).toBeInViewport();
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText(/384 held-out theorems/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Close project' }).click();
    await expect(card).toBeFocused();
});
