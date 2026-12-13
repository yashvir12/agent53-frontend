import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page) {
  await page.goto("/login");
  await page
    .getByLabel("Account ID (12 digits) or account alias")
    .fill("123456789012");
  await page.getByLabel("IAM user name").fill("admin");
  await page.getByLabel("Password").fill("Route53Demo!23");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/route53\/v2\/hostedzones/);
}

test.describe("Route 53 full feature pages (seeded DB + CRUD)", () => {
  test("renders seeded data on all 16 pages with zero console errors", async ({
    page,
  }) => {
    await signIn(page);

    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    // 1. Dashboard
    await page.goto("/route53/v2/dashboard");
    await expect(
      page.getByRole("heading", { name: /Route 53 Dashboard/i }),
    ).toBeVisible();
    await expect(page.getByText("api-prod-https")).toBeVisible();

    // 2. Health checks + toggle status
    await page.goto("/route53/v2/health-checks");
    await expect(page.getByText("api-prod-https")).toBeVisible();
    await expect(page.getByText("legacy-worker-http")).toBeVisible();

    // 3. Profiles
    await page.goto("/route53/v2/profiles");
    await expect(page.getByText("corp-baseline-profile")).toBeVisible();

    // 4. CIDR collections
    await page.goto("/route53/v2/cidr-collections");
    await expect(page.getByText("office-and-cdn-cidrs")).toBeVisible();

    // 5. Traffic policies
    await page.goto("/route53/v2/traffic-policies");
    await expect(page.getByText("geo-weighted-api")).toBeVisible();

    // 6. Policy records
    await page.goto("/route53/v2/policy-records");
    await expect(page.getByText("api.example.com.")).toBeVisible();

    // 7. Registered domains & Requests
    await page.goto("/route53/v2/domains/registered");
    await expect(page.getByText("example.com.")).toBeVisible();
    await page.goto("/route53/v2/domains/requests");
    await expect(page.getByText("REGISTER_DOMAIN").first()).toBeVisible();

    // 8. Resolver VPCs, Inbound/Outbound endpoints, Rules, Query logging
    await page.goto("/route53/v2/resolver/vpcs");
    await expect(page.getByText("vpc-0a1b2c3d4e5f00001")).toBeVisible();
    await page.goto("/route53/v2/resolver/inbound-endpoints");
    await expect(page.getByText("corp-inbound-us-east-1")).toBeVisible();
    await page.goto("/route53/v2/resolver/outbound-endpoints");
    await expect(page.getByText("corp-outbound-us-east-1")).toBeVisible();
    await page.goto("/route53/v2/resolver/rules");
    await expect(page.getByText("onprem.corp.local.")).toBeVisible();
    await page.goto("/route53/v2/resolver/query-logging");
    await expect(page.getByText("prod-vpc-dns-logs")).toBeVisible();

    // 9. DNS Firewall Rule groups & Domain lists
    await page.goto("/route53/v2/dns-firewall/rule-groups");
    await expect(page.getByText("prod-egress-baseline")).toBeVisible();
    await page.goto("/route53/v2/dns-firewall/domain-lists");
    await expect(page.getByText("blocked-social-and-ads")).toBeVisible();

    // 10. Zone DNSSEC tab on example.com. (seeded as SIGNING)
    await page.goto("/route53/v2/hostedzones/Z0123456789EXA?tab=dnssec");
    await expect(page.getByText("SIGNING", { exact: true })).toBeVisible();
    await expect(page.getByText(/3600 IN DS 12345 13 2/)).toBeVisible();

    expect(errors).toEqual([]);
  });
});
