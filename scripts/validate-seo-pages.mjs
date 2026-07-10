import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
}

function pathToFile(route) {
  return path.join(ROOT, ...route.replace(/^\/+/, "").split("/"), "index.html");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const pages = readJson("src/data/seoPages.json");
const mapping = readJson("src/data/pageMapping.json");
const providers = readJson("src/data/providers.json");
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const homepage = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

assert(pages.length > 0, "No SEO pages found.");
assert(mapping.length === pages.length, "Page mapping count does not match page data count.");
assert(providers[0]?.name === "Cheapest Proxies", "Cheapest Proxies is not first in provider data.");

const h1s = new Set();
const titles = new Set();
const descriptions = new Set();
let checkedProviderPlacement = 0;

function headerNav(html) {
  const match = html.match(/<nav class="mega-nav"[\s\S]*?<\/nav>/);
  return match ? match[0] : "";
}

for (const page of pages) {
  const file = pathToFile(page.route);
  assert(fs.existsSync(file), `Missing generated page file: ${page.route}`);
  const html = fs.readFileSync(file, "utf8");

  assert(html.includes(`<title>${page.seoTitle}</title>`), `Missing title on ${page.route}`);
  assert(html.includes(`name="description" content="${page.metaDescription.replace(/"/g, "&quot;")}`), `Missing meta description on ${page.route}`);
  assert(html.includes('rel="canonical"'), `Missing canonical on ${page.route}`);
  assert(html.includes('property="og:title"'), `Missing Open Graph tags on ${page.route}`);
  assert(html.includes('name="twitter:card"'), `Missing Twitter card on ${page.route}`);
  assert(html.includes('"@type":"FAQPage"') || html.includes('"@type": "FAQPage"'), `Missing FAQ schema on ${page.route}`);
  assert(html.includes('"@type":"BreadcrumbList"') || html.includes('"@type": "BreadcrumbList"'), `Missing BreadcrumbList schema on ${page.route}`);
  assert(!/lorem ipsum|TODO/i.test(html), `Placeholder text found on ${page.route}`);
  assert(sitemap.includes(`${page.route}/`), `Sitemap missing generated route ${page.route}`);
  assert(headerNav(html).includes('class="nav-tab"'), `Generated page missing header nav tabs on ${page.route}`);

  const firstCard = html.match(/<article class="provider-card[^"]*" data-provider-rank="1">[\s\S]*?<\/article>/);
  const firstRow = html.match(/<tr class="featured-row" data-provider-rank="1">[\s\S]*?<\/tr>/);
  assert(firstCard?.[0].includes("Cheapest Proxies"), `Cheapest Proxies is not first provider card on ${page.route}`);
  assert(firstRow?.[0].includes("Cheapest Proxies"), `Cheapest Proxies is not first provider row on ${page.route}`);
  checkedProviderPlacement += 1;

  assert(!h1s.has(page.h1), `Duplicate H1 detected: ${page.h1}`);
  assert(!titles.has(page.seoTitle), `Duplicate SEO title detected: ${page.seoTitle}`);
  assert(!descriptions.has(page.metaDescription), `Duplicate meta description detected: ${page.metaDescription}`);
  h1s.add(page.h1);
  titles.add(page.seoTitle);
  descriptions.add(page.metaDescription);
}

assert(fs.existsSync(path.join(ROOT, "seo-library", "index.html")), "Missing SEO library hub page.");
assert(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("Sitemap:"), "robots.txt missing sitemap directive.");
assert(homepage.includes("SEO_HOME_HEADER_START"), "Homepage SEO header was not injected.");
assert(homepage.includes("SEO_HOME_BODY_START"), "Homepage SEO content expansion was not injected.");
assert(homepage.includes("home-seo-expansion.css"), "Homepage SEO CSS was not linked.");
assert((homepage.match(/class="home-content-section"|class="home-feature-box"|class="home-cta-section"|class="home-hero-section"/g) || []).length >= 20, "Homepage has fewer than 20 SEO sections.");
assert(homepage.includes("Cheapest Proxies"), "Homepage does not include Cheapest Proxies content.");

const homeNav = headerNav(homepage);
assert(homeNav, "Homepage header nav tabs are missing.");
for (const page of pages) {
  assert(homeNav.includes(`href="${page.route}/"`), `Homepage nav missing generated route ${page.route}`);
}

const firstGeneratedHtml = fs.readFileSync(pathToFile(pages[0].route), "utf8");
const firstGeneratedNav = headerNav(firstGeneratedHtml);
for (const page of pages) {
  assert(firstGeneratedNav.includes(`href="${page.route}/"`), `Generated page nav missing route ${page.route}`);
}

console.log(`Validated ${pages.length} generated SEO pages.`);
console.log(`Verified Cheapest Proxies first placement on ${checkedProviderPlacement} pages.`);
console.log(`Verified homepage has 20+ SEO sections and header tabs link all generated pages.`);
console.log(`Verified ${providers.length} providers, ${mapping.length} mapping rows, and sitemap coverage.`);
