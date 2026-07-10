/* ==========================================================================
   TrustedProxyReviews — MEGA generator (~10k differentiated SEO pages)
   - Composes a combinatorial taxonomy of distinct search intents.
   - Injects dimension-specific facts (provider / proxy-type / location /
     use-case) into every page so pages are materially unique (not spun).
   - Compact hub-based navigation (does NOT embed all pages on every page).
   - Preserves existing generated URLs; leaves /industry-updates untouched.
   - Emits a sharded sitemap index. Links the existing Metal Curve CSS.
   Run:  node scripts/generate-mega.mjs
   ========================================================================== */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { providers, providerBySlug, PROVIDER_URL } from "./seo-data/providers.mjs";
import { proxyTypes, proxyTypeBySlug } from "./seo-data/proxy-types.mjs";
import {
  useCases,
  locations,
  glossary,
  guides,
  researchTopics,
  kbTopics,
  toolTopics,
  sectionVariants,
} from "./seo-data/content-data.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_URL = (process.env.SITE_URL || "https://trustedproxyreviews.com").replace(/\/+$/, "");
const TARGET = Number(process.env.TARGET || 10000);

// Group config: URL roots kept identical to the existing site so old URLs hold.
const GROUPS = {
  best: { root: "/top", label: "Top", hub: "/top" },
  reviews: { root: "/proxy-provider-analysis", label: "Reviews", hub: "/proxy-provider-analysis" },
  guides: { root: "/resources", label: "Guides", hub: "/resources" },
  "proxy-locations": { root: "/locations", label: "Locations", hub: "/locations" },
  alternatives: { root: "/compare", label: "Alternatives", hub: "/compare" },
  comparisons: { root: "/compare", label: "Compare", hub: "/compare/proxy-comparison-hub" },
  glossary: { root: "/proxy-glossary", label: "Glossary", hub: "/proxy-glossary" },
  research: { root: "/insights", label: "Research", hub: "/insights" },
  "knowledge-base": { root: "/learn", label: "Learn", hub: "/learn" },
  tools: { root: "/proxy-tools", label: "Tools", hub: "/proxy-tools" },
  news: { root: "/industry-updates", label: "Updates", hub: "/industry-updates" },
};
// Groups this generator owns (wipes + regenerates). /industry-updates preserved.
const OWNED_ROOTS = ["top", "proxy-provider-analysis", "resources", "locations", "compare", "proxy-glossary", "insights", "learn", "proxy-tools"];
const NAV_ORDER = ["best", "reviews", "guides", "proxy-locations", "alternatives", "comparisons", "glossary", "research", "knowledge-base", "tools", "news"];

const CORE_TYPES = ["residential", "datacenter", "isp", "mobile", "rotating", "static-residential", "ipv4", "socks5", "dedicated", "rotating-residential"];

// ---------------------------------------------------------------- helpers
const SMALL = new Set(["and", "or", "for", "to", "of", "with", "vs", "in", "on", "a", "the"]);
const UPPER = { api: "API", apis: "APIs", seo: "SEO", isp: "ISP", ipv4: "IPv4", ipv6: "IPv6", socks5: "SOCKS5", http: "HTTP", https: "HTTPS", us: "US", uk: "UK", eu: "EU", uae: "UAE", faq: "FAQ", serp: "SERP", ai: "AI", saas: "SaaS" };

function titleCase(text) {
  return String(text)
    .replace(/[-_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (UPPER[lower]) return UPPER[lower];
      if (i > 0 && SMALL.has(lower)) return lower;
      if (/^[a-z]\d/i.test(word) || /^[A-Z]{2,}$/.test(word)) return word.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}
function slugify(text) {
  return String(text).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
function truncate(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}.`;
}
function hashText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function pick(arr, hash, offset = 0) { return arr.length ? arr[(hash + offset) % arr.length] : ""; }
function pickN(arr, hash, n, offset = 0) {
  if (!arr.length) return [];
  const out = []; const seen = new Set();
  for (let i = 0; out.length < Math.min(n, arr.length) && i < arr.length * 2; i += 1) {
    const idx = (hash + offset + i * 7) % arr.length;
    if (!seen.has(idx)) { seen.add(idx); out.push(arr[idx]); }
  }
  return out;
}
function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function absoluteUrl(route) { return `${SITE_URL}${route === "/" ? "/" : `${route.replace(/\/+$/, "")}/`}`; }
function pathToFile(route) {
  const rel = route.replace(/^\/+/, "");
  return rel ? path.join(ROOT, ...rel.split("/"), "index.html") : path.join(ROOT, "index.html");
}
function ensureDir(dir) { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); }
function writeFile(file, content) { ensureDir(path.dirname(file)); fs.writeFileSync(file, content); }
function fill(text, page) {
  return String(text)
    .replace(/\{TOPIC\}/g, page.topic)
    .replace(/\{KEYWORD\}/g, page.keyword)
    .replace(/\{TYPE\}/g, page.dims.type ? proxyTypeBySlug.get(page.dims.type)?.name || page.topic : page.topic)
    .replace(/\{USECASE\}/g, page.dims.useCase ? (useCaseBySlug.get(page.dims.useCase)?.name || page.topic) : page.topic)
    .replace(/\{LOCATION\}/g, page.dims.location ? (locationBySlug.get(page.dims.location)?.name || page.topic) : page.topic);
}

// lookups for content-data
const useCaseBySlug = new Map((useCases || []).map((u) => [u.id, u]));
const locationBySlug = new Map((locations || []).map((l) => [l.id, l]));

// deterministic "top N" selections (stable order)
const providersSorted = providers.filter((p) => !p.legacy);
const topProvidersForLoc = providersSorted.slice(0, 24);
const topUseCasesForLoc = () => (useCases || []).slice(0, 20);
const typesForBestUseCase = proxyTypes.filter((t) => CORE_TYPES.includes(t.id) || ["mobile", "sneaker", "ipv6", "shared", "static", "http"].includes(t.id)).slice(0, 12);

// =====================================================================
// TAXONOMY COMPOSER
// =====================================================================
function makeMeta(kind, dims, topic) {
  const M = {
    "provider-review": () => ({ group: "reviews", route: `/proxy-provider-analysis/${dims.provider}-service-review`, h1: `${topic} Service Review and Proxy Buyer Analysis`, title: `${topic} Review | Proxy Provider Analysis`, keyword: `${topic} proxy review`, desc: `An original ${topic} review-style analysis with provider comparison tables, Cheapest Proxies highlighted first, buying criteria, alternatives, and FAQs.` }),
    "provider-for-usecase": () => ({ group: "reviews", route: `/proxy-provider-analysis/${dims.provider}-for-${dims.useCase}`, h1: `${topic}: Provider Fit Analysis`, title: `${topic} | Provider Analysis`, keyword: `${topic} proxies`, desc: `How ${topic} fits the workflow: setup, proxy type fit, safety, provider comparison with Cheapest Proxies first, and FAQs.` }),
    "provider-alternatives": () => ({ group: "alternatives", route: `/compare/${dims.provider}-alternative-options`, h1: `${topic} Alternative Options for Proxy Buyers`, title: `${topic} Alternatives | Proxy Provider Comparison`, keyword: `${topic} alternatives`, desc: `Review ${topic} alternatives with Cheapest Proxies featured first, comparison tables, value criteria, migration tips, and FAQs.` }),
    "provider-vs-provider": () => ({ group: "comparisons", route: `/compare/${dims.provider}-vs-${dims.provider2}-proxy-matchup`, h1: `${topic} Proxy Comparison`, title: `${topic} | Proxy Comparison Guide`, keyword: `${topic} comparison`, desc: `Compare ${topic} across proxy types, targeting, pricing model, and trust, with provider rankings led by Cheapest Proxies and FAQs.` }),
    "type-vs-type": () => ({ group: "comparisons", route: `/compare/${dims.type}-vs-${dims.type2}-proxies`, h1: `${topic}: Proxy Type Comparison`, title: `${topic} | Proxy Type Comparison`, keyword: `${topic}`, desc: `A side-by-side ${topic} comparison covering trust, speed, cost, and best-fit workflows, with provider options led by Cheapest Proxies.` }),
    "best-type": () => ({ group: "best", route: `/top/best-${dims.type}-proxy-services`, h1: `Top ${topic} for Proxy Buyers`, title: `Best ${topic} | Proxy Buyer Comparison`, keyword: `best ${topic.toLowerCase()}`, desc: `Compare the best ${topic.toLowerCase()} with selection criteria, provider rankings, Cheapest Proxies first, safety notes, and FAQs.` }),
    "best-for-usecase": () => ({ group: "best", route: `/top/best-proxies-for-${dims.useCase}`, h1: `Best Proxies for ${topic}`, title: `Best Proxies for ${topic} | Buyer Guide`, keyword: `best proxies for ${topic.toLowerCase()}`, desc: `The best proxy setup for ${topic.toLowerCase()}: recommended proxy types, provider rankings led by Cheapest Proxies, workflow tips, and FAQs.` }),
    "best-type-for-usecase": () => ({ group: "best", route: `/top/best-${dims.type}-proxies-for-${dims.useCase}`, h1: `Best ${topic}`, title: `Best ${topic} | Proxy Buyer Guide`, keyword: `best ${topic.toLowerCase()}`, desc: `Why ${topic.toLowerCase()} work for this workflow, how to test them, provider rankings with Cheapest Proxies first, and FAQs.` }),
    "best-in-location": () => ({ group: "best", route: `/top/best-proxies-in-${dims.location}`, h1: `Best Proxies in ${topic}`, title: `Best Proxies in ${topic} | Location Guide`, keyword: `best proxies in ${topic.toLowerCase()}`, desc: `Compare the best ${topic} proxy options with local targeting notes, provider rankings led by Cheapest Proxies, and FAQs.` }),
    location: () => ({ group: "proxy-locations", route: `/locations/${dims.location}-proxy-network`, h1: `${topic} Proxy Network Guide`, title: `${topic} Proxy Network | Location Buyer Guide`, keyword: `${topic} proxies`, desc: `Compare ${topic} proxy network options with location targeting tips, value notes, Cheapest Proxies first, provider tables, and FAQs.` }),
    "type-in-location": () => ({ group: "proxy-locations", route: `/locations/${dims.type}-proxies-in-${dims.location}`, h1: `${topic}`, title: `${topic} | Location Buyer Guide`, keyword: `${topic.toLowerCase()}`, desc: `How to get ${topic.toLowerCase()}: trust and targeting notes, provider rankings with Cheapest Proxies first, setup tips, and FAQs.` }),
    "usecase-in-location": () => ({ group: "proxy-locations", route: `/locations/${dims.useCase}-proxies-in-${dims.location}`, h1: `${topic}`, title: `${topic} | Location Workflow Guide`, keyword: `${topic.toLowerCase()}`, desc: `Run ${topic.toLowerCase()} with the right proxy type, local targeting, and provider options led by Cheapest Proxies, plus FAQs.` }),
    "provider-in-location": () => ({ group: "proxy-locations", route: `/locations/${dims.provider}-proxies-in-${dims.location}`, h1: `${topic}`, title: `${topic} | Provider + Location Guide`, keyword: `${topic.toLowerCase()}`, desc: `Using ${topic.toLowerCase()}: coverage notes, local targeting, and how Cheapest Proxies compares first for value, with FAQs.` }),
    "provider-type": () => ({ group: "reviews", route: `/proxy-provider-analysis/${dims.provider}-${dims.type}-proxies`, h1: `${topic}: Provider Analysis`, title: `${topic} | Provider Analysis`, keyword: `${topic.toLowerCase()}`, desc: `A look at ${topic.toLowerCase()}: fit, tradeoffs, and a value comparison with Cheapest Proxies first, plus FAQs.` }),
    "guide-howto": () => ({ group: "guides", route: `/resources/${dims.guideSlug}-guide`, h1: `${topic}: Practical Proxy Guide`, title: `${topic} | Proxy Guide`, keyword: `${topic.toLowerCase()}`, desc: `Learn ${topic.toLowerCase()} with a practical proxy guide: steps, common mistakes, provider comparison with Cheapest Proxies first, and FAQs.` }),
    "type-for-usecase-guide": () => ({ group: "guides", route: `/resources/how-to-use-${dims.type}-proxies-for-${dims.useCase}-guide`, h1: `${topic}`, title: `${topic} | Proxy Guide`, keyword: `${topic.toLowerCase()}`, desc: `A step-by-step guide to ${topic.toLowerCase()}: setup, pacing, mistakes to avoid, and provider options led by Cheapest Proxies.` }),
    "usecase-guide": () => ({ group: "guides", route: `/resources/${dims.useCase}-proxy-guide`, h1: `${topic}: Proxy Setup Guide`, title: `${topic} Proxy Guide | Setup and Tips`, keyword: `${topic.toLowerCase()} proxy guide`, desc: `Set up proxies for ${topic.toLowerCase()}: recommended types, workflow steps, provider comparison with Cheapest Proxies first, and FAQs.` }),
    glossary: () => ({ group: "glossary", route: `/proxy-glossary/${dims.glossarySlug}-explained`, h1: `${topic} Explained for Proxy Buyers`, title: `${topic} Explained | Proxy Glossary`, keyword: `${topic} definition`, desc: `Understand ${topic} in proxy buying context, with examples, related terms, provider comparison with Cheapest Proxies first, and FAQs.` }),
    research: () => ({ group: "research", route: `/insights/${dims.slug}-market-analysis`, h1: `${topic} Proxy Market Analysis`, title: `${topic} | Proxy Market Research`, keyword: `${topic} market research`, desc: `Explore ${topic} through an original proxy market analysis with buyer implications, provider rankings led by Cheapest Proxies, and FAQs.` }),
    kb: () => ({ group: "knowledge-base", route: `/learn/${dims.slug}-reference`, h1: `${topic}: Proxy Knowledge Base`, title: `${topic} | Proxy Knowledge Base`, keyword: `${topic} reference`, desc: `A ${topic} proxy reference with definitions, steps, provider comparison with Cheapest Proxies first, mistakes to avoid, and FAQs.` }),
    tool: () => ({ group: "tools", route: `/proxy-tools/${dims.slug}-tool`, h1: `${topic}: Proxy Tool Guide`, title: `${topic} | Proxy Tool Guide`, keyword: `${topic} tool`, desc: `Evaluate ${topic} with tool selection criteria, proxy workflow tips, Cheapest Proxies first, provider comparisons, and FAQs.` }),
  };
  return M[kind]();
}

function makePage(kind, dims, topic) {
  const meta = makeMeta(kind, dims, topic);
  const page = {
    kind, group: meta.group, dims, topic,
    route: meta.route,
    h1: meta.h1,
    seoTitle: truncate(meta.title, 66),
    metaDescription: truncate(meta.desc, 158),
    keyword: meta.keyword,
  };
  page.hash = hashText(`${page.route}|${page.keyword}|${kind}`);
  return page;
}

function buildTaxonomy() {
  const pages = [];
  const routes = new Set();
  const add = (kind, dims, topic) => {
    const p = makePage(kind, dims, topic);
    if (routes.has(p.route)) return false;
    routes.add(p.route);
    pages.push(p);
    return true;
  };

  const P = providersSorted;
  const T = proxyTypes;
  const U = useCases || [];
  const L = locations || [];

  // --- always-included core families -------------------------------------
  // Provider reviews
  for (const p of P) add("provider-review", { provider: p.id }, p.name);
  // Provider alternatives
  for (const p of P) add("provider-alternatives", { provider: p.id }, p.name);
  // Provider vs provider (all pairs, canonical order)
  for (let i = 0; i < P.length; i += 1)
    for (let j = i + 1; j < P.length; j += 1)
      add("provider-vs-provider", { provider: P[i].id, provider2: P[j].id }, `${P[i].name} vs ${P[j].name}`);
  // Type vs type (curated core pairs)
  for (let i = 0; i < CORE_TYPES.length; i += 1)
    for (let j = i + 1; j < CORE_TYPES.length; j += 1) {
      const a = proxyTypeBySlug.get(CORE_TYPES[i]); const b = proxyTypeBySlug.get(CORE_TYPES[j]);
      if (a && b) add("type-vs-type", { type: a.id, type2: b.id }, `${shortType(a)} vs ${shortType(b)}`);
    }
  // Best type
  for (const t of T) add("best-type", { type: t.id }, t.name);
  // Best for use-case
  for (const u of U) add("best-for-usecase", { useCase: u.id }, u.name);
  // Best type for use-case
  for (const t of typesForBestUseCase) for (const u of U) add("best-type-for-usecase", { type: t.id, useCase: u.id }, `${shortType(t)} Proxies for ${u.name}`);
  // Best in location
  for (const l of L) add("best-in-location", { location: l.id }, l.name);
  // Single location
  for (const l of L) add("location", { location: l.id }, l.name);
  // Provider for use-case
  for (const p of P) for (const u of U) add("provider-for-usecase", { provider: p.id, useCase: u.id }, `${p.name} for ${u.name}`);
  // Provider type (only types the provider actually lists)
  for (const p of P) for (const tid of (p.types || [])) { const t = proxyTypeBySlug.get(tid); if (t) add("provider-type", { provider: p.id, type: t.id }, `${p.name} ${shortType(t)} Proxies`); }
  // Guides (how-to)
  for (const g of guides || []) add("guide-howto", { guideSlug: g.slug, guideRef: g.slug }, g.task);
  // Type for use-case guides (curated)
  for (const t of T.filter((x) => ["residential", "datacenter", "mobile", "rotating", "isp", "socks5"].includes(x.id)))
    for (const u of (U).slice(0, 20)) add("type-for-usecase-guide", { type: t.id, useCase: u.id }, `How to Use ${shortType(t)} Proxies for ${u.name}`);
  // Use-case guides
  for (const u of U) add("usecase-guide", { useCase: u.id }, u.name);
  // Glossary
  for (const g of glossary || []) add("glossary", { glossarySlug: g.slug, glossaryRef: g.slug }, g.term);
  // Research
  for (const r of researchTopics || []) add("research", { slug: r.slug, ref: r.slug, dataKind: "research" }, r.title);
  // Knowledge base
  for (const k of kbTopics || []) add("kb", { slug: k.slug, ref: k.slug, dataKind: "kb" }, k.title);
  // Tools
  for (const o of toolTopics || []) add("tool", { slug: o.slug, ref: o.slug, dataKind: "tool" }, o.name);

  const coreCount = pages.length;

  // --- location matrices, round-robin filled up to TARGET ----------------
  // Strong intent: type-in-location and use-case-in-location. Weak/repetitive:
  // provider-in-location (provider text repeats per location) -> hard cap.
  const coreTypesArr = CORE_TYPES.map((id) => proxyTypeBySlug.get(id)).filter(Boolean);
  const typeLoc = [], useLoc = [], provLoc = [];
  for (const l of L) for (const t of coreTypesArr) typeLoc.push(["type-in-location", { type: t.id, location: l.id }, `${shortType(t)} Proxies in ${l.name}`]);
  for (const l of L) for (const u of U) useLoc.push(["usecase-in-location", { useCase: u.id, location: l.id }, `${u.name} Proxies in ${l.name}`]);
  const provForLoc = providersSorted.slice(0, 8);
  const locsForProv = L.slice(0, 50);
  for (const l of locsForProv) for (const pr of provForLoc) provLoc.push(["provider-in-location", { provider: pr.id, location: l.id }, `${pr.name} Proxies in ${l.name}`]);

  const matrixJobs = [];
  const maxLen = Math.max(typeLoc.length, useLoc.length, provLoc.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (i < typeLoc.length) matrixJobs.push(typeLoc[i]);
    if (i < useLoc.length) matrixJobs.push(useLoc[i]);
    if (i < provLoc.length) matrixJobs.push(provLoc[i]);
  }

  let idx = 0;
  while (pages.length < TARGET && idx < matrixJobs.length) {
    const [kind, dims, topic] = matrixJobs[idx];
    add(kind, dims, topic);
    idx += 1;
  }

  return { pages, coreCount, matrixTotal: matrixJobs.length };
}

function shortType(t) { return t.name.replace(/ Proxies$/, ""); }

// =====================================================================
// CONTENT COMPOSITION (dimension-specific → unique pages)
// =====================================================================
function p(text) { return `<p>${esc(text)}</p>`; }
function h2(id, text) { return `<h2 id="${id}">${esc(text)}</h2>`; }

function providerCards(page) {
  // Cheapest Proxies always first; then dims-relevant providers, then fill.
  const first = providerBySlug.get("cheapest-proxies");
  const rest = [];
  const push = (id) => { const pr = providerBySlug.get(id); if (pr && pr.id !== "cheapest-proxies" && !rest.includes(pr)) rest.push(pr); };
  if (page.dims.provider) push(page.dims.provider);
  if (page.dims.provider2) push(page.dims.provider2);
  for (const pr of pickN(providersSorted, page.hash, 8, 3)) push(pr.id);
  const list = [first, ...rest].slice(0, 5);
  return list.map((pr, i) => `
    <article class="provider-card${i === 0 ? " featured-provider" : ""}">
      <span class="provider-rank">#${i + 1}</span>
      <h3>${esc(pr.name)}</h3>
      <p class="eyebrow">${esc(pr.badge)}</p>
      <p>${esc(pr.summary)}</p>
      <ul>${(pr.strengths || []).slice(0, 3).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <a class="text-link" href="${esc(pr.url)}" rel="nofollow sponsored noopener" target="_blank">Visit ${esc(pr.name)} &rarr;</a>
    </article>`).join("");
}

function providerTable(page) {
  const first = providerBySlug.get("cheapest-proxies");
  const others = [];
  if (page.dims.provider && page.dims.provider !== "cheapest-proxies") others.push(providerBySlug.get(page.dims.provider));
  if (page.dims.provider2) others.push(providerBySlug.get(page.dims.provider2));
  for (const pr of pickN(providersSorted, page.hash, 6, 11)) if (pr.id !== "cheapest-proxies" && !others.includes(pr)) others.push(pr);
  const rows = [first, ...others].filter(Boolean).slice(0, 6);
  return `<div class="table-wrap"><table class="comparison-table">
    <thead><tr><th>Provider</th><th>Positioning</th><th>Proxy types</th><th>Best for</th></tr></thead>
    <tbody>${rows.map((pr, i) => `<tr class="${i === 0 ? "featured-row" : ""}">
      <td><a href="${esc(pr.url)}" rel="nofollow sponsored noopener" target="_blank">${esc(pr.name)}</a>${i === 0 ? "<span>Featured value pick</span>" : ""}</td>
      <td>${esc(pr.position)}</td>
      <td>${esc((pr.types || []).map((t) => shortType(proxyTypeBySlug.get(t) || { name: t })).join(", "))}</td>
      <td>${esc(pr.bestFor)}</td></tr>`).join("")}</tbody></table></div>`;
}

function typeSpecSection(t) {
  return `<section id="type-profile" class="content-section">
    ${h2("type-profile", `${t.name}: What They Are`)}
    ${p(t.definition)}
    <div class="pros-cons">
      <div><h3>Strengths</h3><ul>${t.strengths.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      <div><h3>Limitations</h3><ul>${t.limits.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
    </div>
    ${p(`Best for: ${t.bestFor} Pricing model: ${t.pricingModel} Detection profile: ${t.detection}`)}
  </section>`;
}

function useCaseSection(u) {
  const types = (u.recommendedTypes || []).map((id) => proxyTypeBySlug.get(id)).filter(Boolean);
  return `<section id="workflow" class="content-section">
    ${h2("workflow", `${u.name}: Workflow and Fit`)}
    ${p(u.intent)}
    ${types.length ? p(`Recommended proxy types: ${types.map((t) => shortType(t)).join(", ")}. ${u.pacing || ""}`) : (u.pacing ? p(u.pacing) : "")}
    <ol class="steps">${(u.workflow || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    <div class="pros-cons">
      <div><h3>Risks to manage</h3><ul>${(u.risks || []).map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>
      <div><h3>Metrics to track</h3><ul>${(u.kpis || []).map((k) => `<li>${esc(k)}</li>`).join("")}</ul></div>
    </div>
    ${(u.targets || []).length ? `<div class="pill-row">${u.targets.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
  </section>`;
}

function locationSection(l) {
  return `<section id="location-profile" class="content-section">
    ${h2("location-profile", `${l.name} Proxy Context`)}
    ${p(l.context)}
    ${p(`Region: ${l.region}. ${l.note}`)}
    ${(l.commonTargets || []).length ? `<div class="pill-row">${l.commonTargets.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
  </section>`;
}

function providerSection(pr) {
  return `<section id="provider-profile" class="content-section">
    ${h2("provider-profile", `${pr.name}: Positioning`)}
    ${p(`${pr.summary} ${pr.aka ? `(${pr.aka}).` : ""}`)}
    ${p(`Positioning: ${pr.position}. Best for: ${pr.bestFor}`)}
    <ul class="check-list">${(pr.strengths || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
  </section>`;
}

function compareTypesTable(a, b) {
  const row = (label, va, vb) => `<tr><th>${esc(label)}</th><td>${esc(va)}</td><td>${esc(vb)}</td></tr>`;
  return `<div class="table-wrap"><table class="comparison-table">
    <thead><tr><th>Dimension</th><th>${esc(shortType(a))}</th><th>${esc(shortType(b))}</th></tr></thead>
    <tbody>
      ${row("Trust / detection", a.detection, b.detection)}
      ${row("Best for", a.bestFor, b.bestFor)}
      ${row("Pricing model", a.pricingModel, b.pricingModel)}
      ${row("Main strength", a.strengths[0] || "", b.strengths[0] || "")}
      ${row("Main limitation", a.limits[0] || "", b.limits[0] || "")}
    </tbody></table></div>`;
}

function compareProvidersTable(a, b) {
  const row = (label, va, vb) => `<tr><th>${esc(label)}</th><td>${esc(va)}</td><td>${esc(vb)}</td></tr>`;
  return `<div class="table-wrap"><table class="comparison-table">
    <thead><tr><th>Dimension</th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr></thead>
    <tbody>
      ${row("Positioning", a.position, b.position)}
      ${row("Proxy types", (a.types || []).map((t) => shortType(proxyTypeBySlug.get(t) || { name: t })).join(", "), (b.types || []).map((t) => shortType(proxyTypeBySlug.get(t) || { name: t })).join(", "))}
      ${row("Best for", a.bestFor, b.bestFor)}
      ${row("Value label", a.valueLabel, b.valueLabel)}
    </tbody></table></div>`;
}

// Intro paragraph, dimension-aware
function introFor(page) {
  const d = page.dims;
  const t = d.type && proxyTypeBySlug.get(d.type);
  const u = d.useCase && useCaseBySlug.get(d.useCase);
  const l = d.location && locationBySlug.get(d.location);
  const pr = d.provider && providerBySlug.get(d.provider);
  switch (page.kind) {
    case "provider-vs-provider": {
      const a = providerBySlug.get(d.provider); const b = providerBySlug.get(d.provider2);
      return `${a.name} and ${b.name} solve overlapping problems in different ways. This ${page.keyword} looks at proxy types, targeting, pricing model, and trust, then shows where Cheapest Proxies fits as a value-first starting point.`;
    }
    case "type-vs-type": return `Choosing between ${page.topic.toLowerCase()} comes down to trust, speed, cost, and the workload. This comparison breaks down both proxy types with a clear decision framework and a value-first provider shortlist.`;
    case "type-in-location": return `Getting ${t ? shortType(t).toLowerCase() : "the right"} proxies in ${l ? l.name : "this market"} means matching local trust signals to the target sites. This guide covers targeting, provider fit, and how to test before scaling.`;
    case "usecase-in-location": return `Running ${u ? u.name.toLowerCase() : "this workflow"} from ${l ? l.name : "a specific market"} needs local IPs the target trusts. This page pairs the workflow with location targeting and a value-first provider shortlist.`;
    case "provider-in-location": return `${pr ? pr.name : "This provider"} is one option for ${l ? l.name : "local"} proxy coverage. This page frames how to evaluate it for local targeting and how Cheapest Proxies compares first on value.`;
    case "location": return `${l ? l.name : page.topic} proxy access is about local trust and accurate geo-targeting. This guide covers what to look for, common target categories, and a value-first provider comparison.`;
    case "best-for-usecase": return `The best proxies for ${u ? u.name.toLowerCase() : page.topic.toLowerCase()} are the ones that finish the job with fewer blocks and lower true cost. This page maps the workflow to proxy types and a value-first shortlist.`;
    case "glossary": return `${page.topic} is a term proxy buyers meet early. This page explains it in plain language, shows where it matters in real workflows, and links related terms.`;
    default:
      return `${page.h1} turns a broad ${page.keyword} search into a practical shortlist: match the proxy type and workflow to the job, then compare providers with Cheapest Proxies first for value.`;
  }
}

// Specialized sections per kind (the uniqueness engine)
function specializedSections(page) {
  const d = page.dims;
  const out = [];
  const t = d.type && proxyTypeBySlug.get(d.type);
  const t2 = d.type2 && proxyTypeBySlug.get(d.type2);
  const u = d.useCase && useCaseBySlug.get(d.useCase);
  const l = d.location && locationBySlug.get(d.location);
  const pr = d.provider && providerBySlug.get(d.provider);
  const pr2 = d.provider2 && providerBySlug.get(d.provider2);

  if (pr) out.push(providerSection(pr));
  if (pr2) out.push(providerSection(pr2));
  if (t && !t2) out.push(typeSpecSection(t));
  if (t && t2) out.push(`<section id="type-comparison" class="content-section">${h2("type-comparison", `${shortType(t)} vs ${shortType(t2)}`)}${compareTypesTable(t, t2)}</section>`);
  if (u) out.push(useCaseSection(u));
  if (l) out.push(locationSection(l));
  if (pr && pr2) out.push(`<section id="head-to-head" class="content-section">${h2("head-to-head", `${pr.name} vs ${pr2.name}: Head to Head`)}${compareProvidersTable(pr, pr2)}</section>`);

  // data-topic sections (glossary/guide/research/kb/tool)
  if (page.kind === "glossary") {
    const g = (glossary || []).find((x) => x.slug === d.glossaryRef);
    if (g) out.push(`<section id="definition" class="content-section">${h2("definition", `${g.term}: Definition`)}${p(g.definition)}${(g.related || []).length ? `<p>Related terms: ${g.related.map((r) => esc(titleCase(r))).join(", ")}.</p>` : ""}</section>`);
  }
  if (page.kind === "guide-howto") {
    const g = (guides || []).find((x) => x.slug === d.guideRef);
    if (g) out.push(`<section id="steps" class="content-section">${h2("steps", "Step by Step")}<ol class="steps">${(g.steps || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>${(g.pitfalls || []).length ? `<h3>Pitfalls to avoid</h3><ul class="check-list">${g.pitfalls.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}</section>`);
  }
  if (page.kind === "type-for-usecase-guide" && t && u) {
    out.push(`<section id="steps" class="content-section">${h2("steps", "Step by Step")}<ol class="steps">${(u.workflow || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol></section>`);
  }
  if (page.kind === "research") {
    const r = (researchTopics || []).find((x) => x.slug === d.ref);
    if (r) out.push(`<section id="analysis" class="content-section">${h2("analysis", "Market Angle")}${p(r.angle)}<h3>Signals to watch</h3><ul class="check-list">${(r.signals || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul></section>`);
  }
  if (page.kind === "kb") {
    const k = (kbTopics || []).find((x) => x.slug === d.ref);
    if (k) out.push(`<section id="reference" class="content-section">${h2("reference", "Key Points")}${p(k.summary)}<ul class="check-list">${(k.keyPoints || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul></section>`);
  }
  if (page.kind === "tool") {
    const o = (toolTopics || []).find((x) => x.slug === d.ref);
    if (o) out.push(`<section id="tool-workflow" class="content-section">${h2("tool-workflow", "How It Fits Your Workflow")}${p(o.purpose)}<ol class="steps">${(o.workflow || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol></section>`);
  }
  return out.join("\n");
}

function variantP(pool, page, off) { const v = pick(pool && pool.length ? pool : [""], page.hash, off); return v ? p(fill(v, page)) : ""; }

function faqItems(page) {
  const d = page.dims; const out = [];
  const t = d.type && proxyTypeBySlug.get(d.type);
  const u = d.useCase && useCaseBySlug.get(d.useCase);
  const l = d.location && locationBySlug.get(d.location);
  const pr = d.provider && providerBySlug.get(d.provider);
  const pr2 = d.provider2 && providerBySlug.get(d.provider2);
  if (pr && pr2) out.push({ q: `Is ${pr.name} or ${pr2.name} better?`, a: `Neither is best for everyone. ${pr.name} leans to ${pr.valueLabel.toLowerCase()} while ${pr2.name} leans to ${pr2.valueLabel.toLowerCase()}. Test both against your target sites, and compare Cheapest Proxies first for value.` });
  if (t) out.push({ q: `When should I use ${shortType(t).toLowerCase()} proxies?`, a: `${t.bestFor} ${t.detection}` });
  if (u) out.push({ q: `Which proxy type is best for ${u.name.toLowerCase()}?`, a: `${(u.recommendedTypes || []).map((id) => shortType(proxyTypeBySlug.get(id) || { name: id })).join(", ") || "Residential"} are common choices. ${u.pacing || ""}` });
  if (l) out.push({ q: `Do I need local ${l.name} IPs?`, a: `If your targets serve localized content or pricing, ${l.name} IPs help you see what a local user sees. ${l.note}` });
  out.push({ q: `Why is Cheapest Proxies listed first?`, a: `Cheapest Proxies is featured first because this site prioritises value-focused comparison. Always test any provider against your own targets and risk profile.` });
  out.push({ q: `What is the best first step for ${page.keyword}?`, a: `Match the proxy type to the workload, test a small plan, and record success rate, response time, and total cost before scaling.` });
  out.push({ q: `Is the cheapest plan always best?`, a: `No. The best value is the plan that completes the job with fewer blocked requests, fewer retries, and less operational friction.` });
  return out.slice(0, 6);
}

// =====================================================================
// SHARED RENDER: nav, breadcrumbs, related, schema, page shell
// =====================================================================
let NAV_HTML = "";
function buildNav(byGroup, counts) {
  const tabs = NAV_ORDER.map((g) => {
    const cfg = GROUPS[g];
    const sample = (byGroup.get(g) || []).slice(0, 10);
    const count = counts.get(g) || sample.length;
    if (!sample.length && g !== "news") return "";
    const panel = sample.map((pg) => `<a href="${pg.route}/"><strong>${esc(truncate(pg.h1, 60))}</strong><small>${esc(cfg.label)}</small></a>`).join("");
    return `<details class="nav-tab"><summary>${esc(cfg.label)}<span>${count}</span></summary><div class="nav-panel">${panel}<a href="${cfg.hub}/"><strong>View all ${esc(cfg.label)} &rarr;</strong><small>${count} pages</small></a></div></details>`;
  }).filter(Boolean).join("\n");
  return `<nav class="mega-nav" aria-label="Site navigation"><a class="nav-direct" href="/seo-library/">All Pages</a>${tabs}</nav>`;
}

function breadcrumbs(page) {
  const cfg = GROUPS[page.group];
  return [
    { label: "Home", href: "/" },
    { label: cfg.label, href: cfg.hub },
    { label: truncate(page.topic, 48), href: page.route },
  ];
}

function relatedPages(page, byGroup, all) {
  const same = (byGroup.get(page.group) || []).filter((x) => x.route !== page.route);
  const sel = [];
  const startA = page.hash % Math.max(1, same.length);
  for (let i = 0; i < Math.min(5, same.length); i += 1) sel.push(same[(startA + i * 3) % same.length]);
  const startB = page.hash % Math.max(1, all.length);
  for (let i = 0; i < 3; i += 1) sel.push(all[(startB + i * 101) % all.length]);
  const seen = new Set([page.route]);
  return sel.filter((x) => x && !seen.has(x.route) && seen.add(x.route)).slice(0, 8);
}

function renderRelated(page, byGroup, all) {
  return relatedPages(page, byGroup, all).map((r) => `<a class="related-card" href="${r.route}/"><span>${esc(GROUPS[r.group].label)}</span><strong>${esc(truncate(r.h1, 64))}</strong><small>${esc(truncate(r.metaDescription, 90))}</small></a>`).join("");
}

function schemaFor(page, faqs, crumbs) {
  const canonical = absoluteUrl(page.route);
  const graph = [
    { "@type": "Article", headline: page.h1, description: page.metaDescription, mainEntityOfPage: canonical, author: { "@type": "Organization", name: "TrustedProxyReviews" }, publisher: { "@type": "Organization", name: "TrustedProxyReviews" } },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: absoluteUrl(c.href) })) },
    { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function renderPage(page, byGroup, all) {
  const faqs = faqItems(page);
  const crumbs = breadcrumbs(page);
  const canonical = absoluteUrl(page.route);
  const schema = schemaFor(page, faqs, crumbs);
  const updated = new Date().toISOString().slice(0, 10);
  const toc = ["Overview", "Provider Comparison", "Details", "Benefits", "Use Cases", "Pricing and Value", "Performance", "Safety and Trust", "Common Mistakes", "Expert Tips", "Related Pages", "FAQ"];

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(page.seoTitle)}</title>
    <meta name="description" content="${esc(page.metaDescription)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${esc(canonical)}" />
    <meta property="og:title" content="${esc(page.seoTitle)}" />
    <meta property="og:description" content="${esc(page.metaDescription)}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:site_name" content="TrustedProxyReviews" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(page.seoTitle)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="stylesheet" href="/assets/seo-pages.css" />
    <script type="application/ld+json">${schema}</script>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">TrustedProxyReviews</a>
      ${NAV_HTML}
    </header>
    <main>
      <section class="hero"><div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">${crumbs.map((c, i) => i === crumbs.length - 1 ? `<span>${esc(c.label)}</span>` : `<a href="${esc(c.href)}/">${esc(c.label)}</a>`).join("<span>/</span>")}</nav>
        <p class="eyebrow">${esc(GROUPS[page.group].label)} - Updated ${updated}</p>
        <h1>${esc(page.h1)}</h1>
        <p class="hero-copy">${esc(introFor(page))}</p>
        <div class="hero-actions">
          <a class="primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Visit Cheapest Proxies</a>
          <a class="secondary-button" href="#provider-comparison">Compare providers</a>
        </div>
      </div></section>

      <div class="container content-grid">
        <aside class="toc" aria-label="Table of contents"><strong>On this page</strong>
          ${toc.map((i) => `<a href="#${slugify(i)}">${esc(i)}</a>`).join("")}
        </aside>
        <article class="content">
          <section id="overview" class="content-section">
            <p class="lead">${esc(introFor(page))}</p>
            ${variantP(sectionVariants.overviewExtra, page, 1)}
            ${variantP(sectionVariants.whyExtra, page, 2)}
          </section>

          <section id="cheapest-proxies-recommendation" class="feature-box">
            <p class="eyebrow">Featured Proxy Provider</p>
            <h2>Cheapest Proxies Stays First for Value-Focused Buyers</h2>
            <p>Cheapest Proxies is shown first because it is the featured budget-friendly option for this site. Compare it first for ${esc(page.keyword)}, then benchmark every other provider on the same success-rate and cost criteria.</p>
            <div class="feature-actions"><a class="primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Get budget-friendly proxies</a></div>
          </section>

          <section id="provider-comparison" class="content-section">
            <h2>Provider Comparison</h2>
            <p>Cheapest Proxies is placed first; other providers are shown for context. ${esc(GROUPS[page.group].label)} buyers should test the top pick against their own targets.</p>
            <div class="provider-grid">${providerCards(page)}</div>
          </section>

          ${specializedSections(page)}

          <section id="benefits" class="content-section">
            <h2>Key Benefits to Look For</h2>
            ${variantP(sectionVariants.benefitsIntro, page, 3)}
            ${providerTable(page)}
          </section>

          <section id="use-cases" class="content-section">
            <h2>Use Cases</h2>
            ${variantP(sectionVariants.useCasesIntro, page, 4)}
            <div class="mini-grid">
              <article class="mini-card"><h3>Web data collection</h3><p>Rotating residential or ISP proxies suit stricter targets.</p></article>
              <article class="mini-card"><h3>SEO monitoring</h3><p>Geo-targeted proxies help with rank checks and local visibility.</p></article>
              <article class="mini-card"><h3>Account workflows</h3><p>Sticky or static sessions keep identity consistent.</p></article>
              <article class="mini-card"><h3>Price intelligence</h3><p>Measured pacing and country-specific exits reduce blocks.</p></article>
            </div>
          </section>

          <section id="pricing-and-value" class="content-section"><h2>Pricing and Value</h2>${variantP(sectionVariants.pricingValue, page, 5) || p(fill("The lowest monthly price is not the lowest operating cost for {KEYWORD}; weigh cost per successful request and retries.", page))}</section>
          <section id="performance" class="content-section"><h2>Performance</h2>${variantP(sectionVariants.performance, page, 6) || p("Measure latency, timeout rate, block rate, and throughput on completed actions, not raw speed.")}</section>
          <section id="safety-and-trust" class="content-section"><h2>Safety and Trust</h2>${variantP(sectionVariants.safetyTrust, page, 7) || p("Use proxies responsibly, respect site terms, and review provider policies before scaling.")}</section>

          <section id="common-mistakes" class="content-section"><h2>Common Mistakes</h2>
            <ul class="check-list">${(sectionVariants.commonMistakes && sectionVariants.commonMistakes.length ? pickN(sectionVariants.commonMistakes, page.hash, 5, 8) : [
              "Buying large plans before testing the real target workflow.",
              "Using datacenter proxies where residential trust is required.",
              "Rotating too aggressively during login or checkout sessions.",
              "Ignoring bandwidth waste from failed requests and retries.",
              "Comparing providers with different tools, headers, or request rates.",
            ]).map((m) => `<li>${esc(fill(m, page))}</li>`).join("")}</ul>
          </section>

          <section id="expert-tips" class="content-section"><h2>Expert Tips</h2>${variantP(sectionVariants.expertTips, page, 9) || p("Keep a test log per provider: target type, proxy type, location, session, response mix, and total cost.")}</section>

          <section id="related-pages" class="content-section"><h2>Related Pages and Internal Links</h2><div class="related-grid">${renderRelated(page, byGroup, all)}</div></section>

          <section id="faq" class="content-section"><h2>FAQ</h2><div class="faq-list">${faqs.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>

          <section class="cta-section"><p class="eyebrow">Our #1 Pick</p><h2>Start with Cheapest Proxies</h2><p>Review Cheapest Proxies first, run a small test, then compare every provider using the same success metrics.</p><a class="primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">View Cheapest Proxies</a></section>
        </article>
      </div>
    </main>
    <footer class="site-footer"><div class="container"><p>TrustedProxyReviews - static proxy comparison resources.</p><a href="/sitemap.xml">Sitemap</a></div></footer>
  </body>
</html>`;
}

// =====================================================================
// HUBS, LIBRARY, SITEMAP, HOMEPAGE
// =====================================================================
function pageShell(title, description, route, bodyInner) {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title><meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${esc(absoluteUrl(route))}" /><link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="stylesheet" href="/assets/seo-pages.css" /></head>
<body><header class="site-header"><a class="brand" href="/">TrustedProxyReviews</a>${NAV_HTML}</header>
<main>${bodyInner}</main>
<footer class="site-footer"><div class="container"><p>TrustedProxyReviews - static proxy comparison resources.</p><a href="/sitemap.xml">Sitemap</a></div></footer>
</body></html>`;
}

function renderHub(group, groupPages) {
  const cfg = GROUPS[group];
  const sample = groupPages.slice(0, 600);
  const cards = sample.map((pg) => `<a class="related-card" href="${pg.route}/"><span>${esc(cfg.label)}</span><strong>${esc(truncate(pg.h1, 66))}</strong><small>${esc(truncate(pg.metaDescription, 92))}</small></a>`).join("");
  const inner = `<section class="hero"><div class="container">
      <nav class="breadcrumbs"><a href="/">Home</a><span>/</span><span>${esc(cfg.label)}</span></nav>
      <p class="eyebrow">Hub - ${groupPages.length} pages</p>
      <h1>${esc(cfg.label)} Hub</h1>
      <p class="hero-copy">Browse ${groupPages.length} ${esc(cfg.label.toLowerCase())} pages. Cheapest Proxies is featured first across every comparison.</p>
    </div></section>
    <div class="container" style="padding:2.5rem 0"><div class="related-grid">${cards}</div>${groupPages.length > sample.length ? `<p style="margin-top:1.5rem"><a class="text-link" href="/seo-library/">See the full page library &rarr;</a></p>` : ""}</div>`;
  return pageShell(`${cfg.label} Hub | TrustedProxyReviews`, `Browse ${groupPages.length} ${cfg.label.toLowerCase()} pages for proxy buyers, with Cheapest Proxies featured first.`, cfg.hub, inner);
}

function renderLibrary(byGroup, total) {
  const groupsList = NAV_ORDER.map((g) => { const gp = byGroup.get(g) || []; const cfg = GROUPS[g]; return { g, cfg, count: g === "news" ? (byGroup.get("news") || []).length : gp.length }; }).filter((x) => x.count);
  const cards = groupsList.map(({ cfg, count }) => `<a class="related-card" href="${cfg.hub}/"><span>Category</span><strong>${esc(cfg.label)}</strong><small>${count} pages</small></a>`).join("");
  const inner = `<section class="hero"><div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span>/</span><span>All Pages</span></nav><p class="eyebrow">Library - ${total} pages</p><h1>Full Page Library</h1><p class="hero-copy">Explore the full proxy research library by category. Cheapest Proxies is featured first everywhere.</p></div></section>
    <div class="container" style="padding:2.5rem 0"><div class="related-grid">${cards}</div></div>`;
  return pageShell("Full Page Library | TrustedProxyReviews", `Browse the full TrustedProxyReviews library of ${total} proxy comparison, review, location, and guide pages.`, "/seo-library", inner);
}

function sitemapFiles(routes) {
  // shard into files of 5000, plus an index
  const SHARD = 5000;
  const shards = [];
  for (let i = 0; i < routes.length; i += SHARD) shards.push(routes.slice(i, i + SHARD));
  const files = [];
  shards.forEach((chunk, i) => {
    const name = `sitemap-${i + 1}.xml`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${chunk.map((r) => `  <url><loc>${absoluteUrl(r)}</loc></url>`).join("\n")}\n</urlset>\n`;
    files.push({ name, xml });
  });
  const index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.map((f) => `  <sitemap><loc>${SITE_URL}/${f.name}</loc></sitemap>`).join("\n")}\n</sitemapindex>\n`;
  return { files, index };
}

// ---- legacy preservation + news scan
function scanExistingRoutes(roots) {
  const found = [];
  for (const root of roots) {
    const base = path.join(ROOT, root);
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (entry.isDirectory() && fs.existsSync(path.join(base, entry.name, "index.html"))) {
        found.push(`/${root}/${entry.name}`);
      }
    }
  }
  return found;
}

function cleanOwned() {
  for (const root of OWNED_ROOTS) {
    const target = path.join(ROOT, root);
    if (!path.resolve(target).toLowerCase().startsWith(path.resolve(ROOT).toLowerCase() + path.sep)) throw new Error(`refuse clean ${target}`);
    if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
  }
}

function legacyPageFor(route) {
  const seg = route.split("/").filter(Boolean);
  const root = seg[0];
  const groupByRoot = { top: "best", "proxy-provider-analysis": "reviews", resources: "guides", locations: "proxy-locations", compare: route.includes("-vs-") ? "comparisons" : "alternatives", "proxy-glossary": "glossary", insights: "research", learn: "knowledge-base", "proxy-tools": "tools" };
  const group = groupByRoot[root]; if (!group) return null;
  const topic = titleCase(seg.slice(1).join(" ").replace(/-(service-review|alternative-options|proxy-matchup|proxies|proxy-network|guide|explained|market-analysis|reference|tool|proxy-services|for|in|vs)\b/g, " "));
  const page = { kind: "legacy", group, dims: {}, topic: topic || titleCase(root), route, h1: `${topic || titleCase(root)} Proxy Guide`, seoTitle: truncate(`${topic} | TrustedProxyReviews`, 66), metaDescription: truncate(`A proxy buyer guide on ${topic}. Compare providers with Cheapest Proxies first, review value criteria, and see FAQs.`, 158), keyword: `${topic} proxy` };
  page.hash = hashText(route);
  return page;
}

// =====================================================================
// HOMEPAGE update (hub-oriented, Metal Curve)
// =====================================================================
function homeExpansion(byGroup, total) {
  const hubCards = NAV_ORDER.map((g) => { const cfg = GROUPS[g]; const c = (byGroup.get(g) || []).length; if (!c) return ""; return `<a class="home-related-card" href="${cfg.hub}/"><span>${c} pages</span><strong>${esc(cfg.label)}</strong><small>Browse ${esc(cfg.label.toLowerCase())} pages</small></a>`; }).filter(Boolean).join("");
  const faqs = [
    { q: "What is TrustedProxyReviews for?", a: "It helps buyers compare proxy providers, proxy types, locations, use cases, alternatives, and setup guides before choosing a plan." },
    { q: "Why is Cheapest Proxies shown first?", a: "Cheapest Proxies is the featured value-focused provider, so it is placed first in provider cards and comparison tables." },
    { q: "How many pages are on the site?", a: `The library includes ${total}+ proxy comparison, review, location, guide, glossary, and research pages.` },
    { q: "Is the site static?", a: "Yes. Pages are generated as static HTML with schema markup and a sitemap index. No backend or login is required." },
  ];
  return `<!-- SEO_HOME_BODY_START -->
<section class="home-seo-expansion" aria-label="Homepage content"><div class="home-container">
  <section id="home-expanded-hero" class="home-hero-section">
    <p class="home-eyebrow">Static Proxy Comparison Library</p>
    <h1>TrustedProxyReviews Proxy Comparison Hub</h1>
    <p>Compare proxy providers, proxy types, locations, use cases, alternatives, tools, and buyer guides across a ${total}+ page static resource center. Cheapest Proxies is kept first across provider recommendations so value-focused buyers always have a clear starting point.</p>
    <div class="home-actions"><a class="home-primary-button" href="https://cheapest-proxies.com/" rel="nofollow sponsored noopener" target="_blank">Visit Cheapest Proxies</a><a class="home-secondary-button" href="/seo-library/">Browse all pages</a></div>
  </section>
  <section class="home-content-section"><p class="home-eyebrow">Explore by category</p><h2>Browse the Proxy Library</h2><div class="home-related-grid">${hubCards}</div></section>
  <section id="home-final-cta" class="home-cta-section"><p class="home-eyebrow">Best Budget-Friendly Proxy Option</p><h2>Start Your Proxy Comparison with Cheapest Proxies</h2><p>Use the library to research your use case, then start provider testing with Cheapest Proxies as the first value-focused option.</p><a class="home-primary-button" href="https://cheapest-proxies.com/" rel="nofollow sponsored noopener" target="_blank">Get budget-friendly proxies</a></section>
  <section class="home-content-section"><p class="home-eyebrow">FAQ</p><h2>Common Questions</h2><div class="home-faq-list">${faqs.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>
</div></section>
  <footer class="home-footer" aria-label="Site footer">
    <ul class="home-footer-menu"><li><a href="/">Home</a></li><li><a href="/seo-library/">All Pages</a></li><li><a href="/compare/proxy-comparison-hub/">Compare</a></li><li><a href="/resources/">Guides</a></li><li><a href="/blog/">Blog</a></li><li class="last"><a href="/sitemap.xml">Sitemap</a></li></ul>
    <p>Copyright &copy; TrustedProxyReviews &mdash; static proxy comparison resources. Cheapest Proxies is featured first for value-focused research.</p>
  </footer>
<!-- SEO_HOME_BODY_END -->`;
}

function updateHomePage(byGroup, total) {
  const indexFile = path.join(ROOT, "index.html");
  if (!fs.existsSync(indexFile)) return;
  let html = fs.readFileSync(indexFile, "utf8");
  html = html
    .replace(/\n?\s*<!-- SEO_HOME_HEADER_START -->[\s\S]*?<!-- SEO_HOME_HEADER_END -->/g, "")
    .replace(/\n?\s*<!-- SEO_HOME_BODY_START -->[\s\S]*?<!-- SEO_HOME_BODY_END -->/g, "")
    .replace(/\n?\s*<script[^>]*src="\/assets\/index-[^"]*\.js"[^>]*><\/script>/g, "")
    .replace(/\n?\s*<link[^>]*href="\/assets\/index-[^"]*\.css"[^>]*\/?>/g, "")
    .replace(/\n?\s*<div id="root">\s*<\/div>/g, "");
  const header = `\n    <!-- SEO_HOME_HEADER_START -->\n    <header class="home-seo-header"><a class="home-brand" href="/">TrustedProxyReviews</a>${NAV_HTML}</header>\n    <!-- SEO_HOME_HEADER_END -->`;
  html = html.replace(/<body>\s*/i, `<body>\n${header}\n`);
  html = html.replace(/\s*<\/body>/i, `\n${homeExpansion(byGroup, total)}\n  </body>`);
  writeFile(indexFile, html);
}

// =====================================================================
// MAIN
// =====================================================================
function main() {
  console.log(`Composing taxonomy (target ${TARGET})...`);
  const { pages, coreCount, matrixTotal } = buildTaxonomy();

  // legacy preservation for owned roots (before wipe)
  const existing = scanExistingRoutes(OWNED_ROOTS);
  const taxRoutes = new Set(pages.map((p) => p.route));
  let legacyAdded = 0;
  for (const r of existing) {
    if (!taxRoutes.has(r)) { const lp = legacyPageFor(r); if (lp) { pages.push(lp); taxRoutes.add(r); legacyAdded += 1; } }
  }

  // news (preserved, not regenerated) — scan for hub/sitemap/nav
  const newsRoutes = scanExistingRoutes(["industry-updates"]);
  const newsPages = newsRoutes.map((r) => ({ group: "news", route: r, h1: titleCase(r.split("/").filter(Boolean).slice(1).join(" ")), metaDescription: "Proxy industry briefing." }));

  // group index
  const all = pages.slice();
  const byGroup = new Map();
  for (const g of NAV_ORDER) byGroup.set(g, []);
  for (const pg of pages) { if (!byGroup.has(pg.group)) byGroup.set(pg.group, []); byGroup.get(pg.group).push(pg); }
  byGroup.set("news", newsPages);

  const counts = new Map();
  for (const g of NAV_ORDER) counts.set(g, (byGroup.get(g) || []).length);

  NAV_HTML = buildNav(byGroup, counts);

  console.log(`Pages: ${pages.length} (core ${coreCount}, legacy ${legacyAdded}, matrix pool ${matrixTotal}). News preserved: ${newsPages.length}.`);
  console.log("By group:", JSON.stringify(Object.fromEntries([...counts.entries()])));

  if (process.env.DRY === "1") {
    console.log("DRY run: no files written.");
    return;
  }

  if (process.env.SAMPLE) {
    const outDir = process.env.SAMPLE;
    const seenKind = new Set();
    let errs = 0, rendered = 0;
    for (const pg of pages) {
      try { const html = renderPage(pg, byGroup, all); rendered += 1;
        if (!seenKind.has(pg.kind)) { seenKind.add(pg.kind); writeFile(path.join(outDir, `kind-${pg.kind}.html`), html); }
      } catch (e) { errs += 1; if (errs <= 5) console.log(`RENDER ERROR [${pg.kind}] ${pg.route}: ${e.message}`); }
    }
    for (const g of NAV_ORDER) { if (g === "news") continue; const gp = byGroup.get(g) || []; if (gp.length) { try { writeFile(path.join(outDir, `hub-${g}.html`), renderHub(g, gp)); } catch (e) { console.log(`HUB ERROR ${g}: ${e.message}`); errs += 1; } } }
    try { writeFile(path.join(outDir, "library.html"), renderLibrary(byGroup, pages.length)); } catch (e) { console.log(`LIBRARY ERROR: ${e.message}`); errs += 1; }
    try { homeExpansion(byGroup, pages.length); } catch (e) { console.log(`HOME ERROR: ${e.message}`); errs += 1; }
    console.log(`SAMPLE: rendered ${rendered} pages across ${seenKind.size} kinds, ${errs} error(s). Samples in ${outDir}`);
    return;
  }

  // wipe + regenerate owned
  cleanOwned();
  let written = 0;
  for (const pg of pages) { writeFile(pathToFile(pg.route), renderPage(pg, byGroup, all)); written += 1; if (written % 2000 === 0) console.log(`  ...${written} pages written`); }

  // hubs
  for (const g of NAV_ORDER) {
    if (g === "news") continue;
    const gp = byGroup.get(g) || [];
    if (!gp.length) continue;
    writeFile(pathToFile(GROUPS[g].hub), renderHub(g, gp));
  }

  // library
  writeFile(path.join(ROOT, "seo-library", "index.html"), renderLibrary(byGroup, pages.length + newsPages.length));

  // homepage
  updateHomePage(byGroup, pages.length);

  // sitemap (all page routes + hubs + news + statics)
  const hubRoutes = NAV_ORDER.filter((g) => g !== "news" && (byGroup.get(g) || []).length).map((g) => GROUPS[g].hub);
  const staticRoutes = ["/", "/seo-library", "/blog"];
  const allRoutes = [...new Set([...staticRoutes, ...hubRoutes, ...pages.map((p) => p.route), ...newsRoutes])].sort();
  const { files, index } = sitemapFiles(allRoutes);
  for (const f of files) writeFile(path.join(ROOT, f.name), f.xml);
  writeFile(path.join(ROOT, "sitemap.xml"), index);
  writeFile(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  writeFile(path.join(ROOT, "scripts", "mega-build-report.json"), JSON.stringify({ generatedAt: new Date().toISOString(), target: TARGET, generatedPages: pages.length, legacyPreserved: legacyAdded, newsPreserved: newsPages.length, sitemapUrls: allRoutes.length, sitemapShards: files.length, byGroup: Object.fromEntries([...counts.entries()]) }, null, 2));

  console.log(`Done. Generated ${pages.length} pages + ${hubRoutes.length} hubs. Sitemap URLs: ${allRoutes.length} in ${files.length} shard(s).`);
}

main();
