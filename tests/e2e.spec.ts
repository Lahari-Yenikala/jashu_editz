import { test, expect } from '@playwright/test';

test('Luxury Service Website E2E: Home, Services, Pricing, WhatsApp links, Contact, Mobile & 404', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // 1. Landing Page (Desktop 1366x768)
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Your Vision\./i })).toBeVisible();
  await expect(
    page.getByText('Premium video editing that transforms ordinary footage into extraordinary content.')
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore Our Services' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Get a Custom Quote' })).toBeVisible();

  // Check Services Section
  await expect(page.getByRole('heading', { name: 'Instagram Reels Editing' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'YouTube Shorts Editing' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Custom Video Editing' })).toBeVisible();

  const overflowDesktop = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflowDesktop).toBe(false);

  // 2. Pricing Page (3 paid plans: Basic ₹399, Premium ₹599, Professional ₹699)
  await page.getByRole('link', { name: 'Pricing', exact: true }).first().click();
  await expect(page).toHaveURL(/\/pricing/);
  await expect(page.getByRole('heading', { name: 'Basic' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Premium' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Professional' })).toBeVisible();
  await expect(page.getByText('₹399')).toBeVisible();
  await expect(page.getByText('₹599')).toBeVisible();
  await expect(page.getByText('₹699')).toBeVisible();
  await expect(page.getByText('Recommended')).toBeVisible();

  // Verify WhatsApp prefilled link for Premium ₹599
  const premiumBtn = page.getByRole('link', { name: /Order Premium on WhatsApp/i });
  const href = await premiumBtn.getAttribute('href');
  expect(href).toContain('https://wa.me/919866198903?text=');
  expect(decodeURIComponent(href || '')).toContain('Premium video editing plan priced at ₹599');

  // 3. Contact Page
  await page.getByRole('link', { name: 'Contact', exact: true }).first().click();
  await expect(page).toHaveURL(/\/contact/);
  await page.getByPlaceholder('Your name').fill('Playwright Client');
  await page.getByPlaceholder('you@example.com').fill('client@example.com');
  await page
    .getByPlaceholder('Describe your footage, platform, and editing style...')
    .fill('Looking for Premium Reels editing for my brand launch.');
  await page.getByRole('button', { name: 'Submit Enquiry' }).click();
  await expect(page.getByText('Your enquiry has been received and stored')).toBeVisible();

  // 4. Mobile Viewport Check (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Your Vision\./i })).toBeVisible();
  const overflowMobile = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflowMobile).toBe(false);

  // 5. 404 Page
  await page.goto('/non-existent-route-xyz');
  await expect(page.getByText('Page Not Found')).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
