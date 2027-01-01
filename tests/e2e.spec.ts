import { test, expect } from '@playwright/test';

test('Desktop & Mobile E2E user journey, navigation, pricing, contact, and editor', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // 1. Landing Page
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Create. Edit. Express.' })).toBeVisible();
  await expect(page.getByText('9866198903').first()).toBeVisible();

  // Check no horizontal overflow on desktop
  const overflowDesktop = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflowDesktop).toBe(false);

  // 2. Pricing Page
  await page.getByRole('link', { name: 'Pricing', exact: true }).first().click();
  await expect(page).toHaveURL(/\/pricing/);
  await expect(page.getByText('Free Plan')).toBeVisible();
  await expect(page.getByText('Pro Plan')).toBeVisible();

  // 3. Contact Page
  await page.getByRole('link', { name: 'Contact', exact: true }).first().click();
  await expect(page).toHaveURL(/\/contact/);
  await page.getByPlaceholder('Your name').fill('Playwright Tester');
  await page.getByPlaceholder('you@example.com').fill('pw@example.com');
  await page.getByPlaceholder('How can we help?').fill('Testing Contact Form');
  await page.getByPlaceholder('Tell us about your requirements...').fill('This is an automated Playwright E2E test enquiry.');
  await page.getByRole('button', { name: 'Submit Enquiry' }).click();
  await expect(page.getByText('Your enquiry has been received')).toBeVisible();

  // 4. Register -> Dashboard -> Create Project -> Editor
  await page.goto('/register');
  const uniqueEmail = `e2e_${Date.now()}@example.com`;
  await page.getByPlaceholder('Jashu Creator').fill('E2E Creator');
  await page.getByPlaceholder('creator@example.com').fill(uniqueEmail);
  await page.getByPlaceholder('Create a strong password').fill('Password123');
  await page.getByPlaceholder('Re-enter password').fill('Password123');
  await page.getByRole('button', { name: 'Create Account' }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await page.getByRole('button', { name: 'Create Project' }).first().click();
  await page.getByPlaceholder('e.g. Summer Travel Reel').fill('E2E Reel');
  await page.getByRole('button', { name: 'Create & Open' }).click();

  await expect(page).toHaveURL(/\/editor\//);
  await expect(page.getByRole('heading', { name: 'E2E Reel' })).toBeVisible();
  await page.getByRole('button', { name: 'Add Text' }).click();
  await expect(page.getByText('Your Text Here').first()).toBeVisible();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved').first()).toBeVisible();

  // 5. Mobile viewport check (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const overflowMobile = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflowMobile).toBe(false);

  // 6. 404 Page
  await page.goto('/non-existent-route-xyz');
  await expect(page.getByText('Page Not Found')).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
