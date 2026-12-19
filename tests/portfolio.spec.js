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
        await expect(dialog.getByRole('heading', {level: 2})).toHaveText(await card.getAttribute('aria-label'));
        const date = await dialog.locator('#popup-text > .date-text').boundingBox();
        const description = await dialog.locator('.project-description').boundingBox();
        expect(description.y).toBeGreaterThan(date.y + date.height);
        const links = dialog.locator('.project-source-links a');
        for (const link of await links.all()) {
            await expect(link).toHaveAttribute('target', '_blank');
            const icon = link.locator('img');
            await expect.poll(() => icon.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
            expect((await link.boundingBox()).y).toBeGreaterThan(description.y + description.height);
        }
        if (i === 0) {
            await expect(dialog.getByRole('link', {name: 'Self-play training code'})).toHaveAttribute('href', 'https://github.com/magn3144/alpha-STP');
            await expect(dialog.getByRole('link', {name: 'Tree-search prover code'})).toHaveAttribute('href', 'https://github.com/magn3144/delta-proof');
            await expect(links).toHaveCount(2);
            for (const link of await links.all()) {
                await expect(link.locator('img')).toHaveAttribute('src', /github/);
            }
            const repo = 'https://github.com/magn3144/alpha-STP';
            await context.route(repo, (route) => route.fulfill({ body: 'GitHub link target verified' }));
            const [sourceTab] = await Promise.all([context.waitForEvent('page'), links.first().click()]);
            await expect(sourceTab).toHaveURL(repo);
            await sourceTab.close();
            await links.first().scrollIntoViewIfNeeded();
            await screenshot(page, info.project.name, 'project-repositories');
            await page.keyboard.press('Escape');
        } else if (i === 1) {
            await expect(dialog.getByRole('link', {name: 'View on GitHub'})).toHaveAttribute('href', 'https://github.com/TheGoldenChicken/decision_transformer');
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

test('centers the thesis thumbnail title like the other project titles', async ({ page }) => {
    await page.goto('/projects.html');
    for (const width of [320, 641, 1440]) {
        await page.setViewportSize({width, height: 900});
        const titles = page.locator('.project-item-title');
        const offsets = await titles.evaluateAll((items) => items.slice(0, 2).map((title) => {
            const box = title.getBoundingClientRect();
            const card = title.closest('.project-item').getBoundingClientRect();
            return (box.top + box.height / 2 - (card.top + card.height / 2)) / box.height;
        }));
        expect(offsets).toHaveLength(2);
        expect(offsets[0]).toBeCloseTo(width <= 640 ? 0 : -0.45, 1);
        expect(offsets[0]).toBeCloseTo(offsets[1], 1);
    }
});

test('reveals the thesis card preview on hover and keyboard focus', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'Touch cards do not use a hover reveal');
    await page.goto('/projects.html');
    const card = page.locator('#master-thesis');
    const artwork = card.locator('.project-image-container');
    await expect(artwork).toHaveCSS('transform', 'none');
    await card.hover();
    await expect(artwork).not.toHaveCSS('transform', 'none');
    const preview = card.locator('.project-text-container');
    await expect(preview).toContainText('Training a language model');
    await expect(preview).toBeInViewport({ ratio: 0.9 });
    await page.mouse.move(1, 1);
    await expect(artwork).toHaveCSS('transform', 'none');
    await page.keyboard.press('Tab');
    await card.focus();
    await expect(card).toBeFocused();
    await expect(artwork).not.toHaveCSS('transform', 'none');
});

test('opens the thesis from the homepage link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'View my master’s thesis project' }).click();
    await expect(page).toHaveURL(/projects\.html#master-thesis$/);
    const card = page.getByRole('button', { name: 'Master’s Thesis: LLM Theorem Proving in Lean' });
    await expect(card).toBeInViewport();
    await card.click();
    const dialog = page.getByRole('dialog');
    const cover = dialog.getByRole('img', {name: /proof search tree from the thesis cover/i});
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute('src', /thesis-cover-tree/);
    await expect(cover).toHaveCSS('object-fit', 'contain');
    const cardArtwork = card.locator('img');
    await expect(cardArtwork).toHaveAttribute('src', /thesis-cover-tree/);
    await expect(cardArtwork).toHaveCSS('object-fit', 'contain');
    await expect(dialog.getByRole('heading', {level: 3})).toHaveText([
        'Summary', 'How it works', 'What the experiments showed',
    ]);
    await expect(dialog.getByText(/a language that can check each proof for correctness/)).toBeVisible();
    await expect(dialog.getByText(/batch inference across GPUs/)).toBeVisible();
    await expect(dialog.getByText(/from 2% to over 3.5%/)).toBeVisible();
    await expect(dialog.getByText(/edged ahead of expert iteration/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Close project' }).click();
    await expect(card).toBeFocused();
});

test('connects the timeline dots center to center without extending past either end', async ({ page }, info) => {
    await page.goto('/');
    const timeline = page.locator('.home-timeline');
    await expect(timeline.locator('li')).toHaveCount(4);
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({width, height: 900});
        const markers = await timeline.locator('li').evaluateAll((items) => items.map((item) => {
            const box = item.getBoundingClientRect();
            const dot = getComputedStyle(item, '::before');
            const line = getComputedStyle(item, '::after');
            return {
                x: box.x + parseFloat(dot.left),
                y: box.y + parseFloat(dot.top),
                lineX: box.x + parseFloat(line.left),
                lineY: box.y + parseFloat(line.top),
                lineHeight: parseFloat(line.height),
                hasLine: line.content !== 'none',
                borderWidth: getComputedStyle(item).borderLeftWidth,
            };
        }));
        for (const [i, marker] of markers.entries()) {
            expect(marker.x).toBeCloseTo(markers[0].x, 1);
            expect(marker.borderWidth).toBe('0px');
            if (i === markers.length - 1) {
                expect(marker.hasLine).toBe(false);
            } else {
                expect(marker.hasLine).toBe(true);
                expect(marker.lineX).toBeCloseTo(marker.x, 1);
                expect(marker.lineY).toBeCloseTo(marker.y, 1);
                expect(marker.lineY + marker.lineHeight).toBeCloseTo(markers[i + 1].y, 1);
            }
        }
        if (screenshotDir && width === (info.project.name === 'phone' ? 390 : 1440)) {
            await mkdir(screenshotDir, { recursive: true });
            await timeline.screenshot({path: join(screenshotDir, `${info.project.name}-timeline.png`)});
        }
    }
});
