import { test, expect } from '@playwright/test';

test('jashu__editz Royal Green Platform E2E: Login at /, Home, Services, Pricing, Contact, Mobile & 404', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // 1. Root URL displays Customer Login Page (Desktop 1366x768)
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In to Dashboard' })).toBeVisible();

  const overflowLogin = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflowLogin).toBe(false);

  // 2. Navigate to Home Showcase (/home)
  await page.getByRole('link', { name: 'Home', exact: true }).first().click();
  await expect(page).toHaveURL(/\/home/);
  await expect(page.getByRole('heading', { name: /Your Vision\./i })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore Our Services' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Get Started' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Instagram Reels Editing' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'YouTube Shorts Editing' })).toBeVisible();

  // 3. Pricing Page (Basic ₹399, Premium ₹599, Professional ₹699)
  await page.getByRole('link', { name: 'Pricing', exact: true }).first().click();
  await expect(page).toHaveURL(/\/pricing/);
  await expect(page.getByRole('heading', { name: 'Basic', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Premium', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Professional', exact: true })).toBeVisible();
  await expect(page.getByText('₹399', { exact: true })).toBeVisible();
  await expect(page.getByText('₹599', { exact: true })).toBeVisible();
  await expect(page.getByText('₹699', { exact: true })).toBeVisible();

  // 4. Contact Page
  await page.getByRole('link', { name: 'Contact', exact: true }).first().click();
  await expect(page).toHaveURL(/\/contact/);
  await page.getByPlaceholder('Your name').fill('Playwright Client');
  await page.getByPlaceholder('you@example.com').fill('client@example.com');
  await page
    .getByPlaceholder('Describe your footage, platform, and editing style...')
    .fill('Looking for Premium Reels editing for my brand launch.');
  await page.getByRole('button', { name: 'Submit Enquiry' }).click();
  await expect(page.getByText('Your enquiry has been received and stored')).toBeVisible();

  // 5. Mobile Viewport Check (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
  const overflowMobile = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflowMobile).toBe(false);

  // 6. Private Admin Panel Isolation & /admin/login -> /admin/dashboard flow
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole('heading', { name: 'Jashwanth Super Admin' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In to Admin Panel' })).toBeVisible();

  // Ensure no admin link appears on public customer pages
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Admin/i })).toHaveCount(0);
  await page.goto('/home');
  await expect(page.getByRole('link', { name: /Admin/i })).toHaveCount(0);

  // Admin Login via /admin/login redirects to /admin/dashboard
  await page.goto('/admin/login');
  await page.getByPlaceholder('Enter admin email').fill('rjeshu1355@gmail.com');
  await page.getByPlaceholder('Enter admin password').fill('AdminPass123');
  await page.getByRole('button', { name: 'Sign In to Admin Panel' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard/);
  await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();

  // Page refresh preserves /admin/dashboard
  await page.reload();
  await expect(page).toHaveURL(/\/admin\/dashboard/);
  await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();

  // Admin visiting /dashboard or /login is never shown Customer Portal
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/admin\/dashboard/);

  // Verify /works and /reviews pages
  await page.goto('/works');
  await expect(page.getByRole('heading', { name: 'Sample Edited Works' })).toBeVisible();

  await page.goto('/reviews');
  await expect(page.getByRole('heading', { name: 'Customer Reviews' })).toBeVisible();
  await page.getByPlaceholder('Enter your name').fill('Playwright Reviewer');
  await page
    .getByPlaceholder('Tell others about the editing quality, pacing, and communication...')
    .fill('Super clean transitions and fast communication!');
  await page.getByRole('button', { name: 'Submit Review' }).click();
  await expect(page.getByText('Super clean transitions and fast communication!')).toBeVisible();

  // Verify /register route works independently
  await page.goto('/register');
  await expect(page.getByRole('heading', { name: 'Create Customer Account' })).toBeVisible();

  // 7. 404 Page
  await page.goto('/non-existent-route-xyz');
  await expect(page.getByText('Page Not Found')).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
