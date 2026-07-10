import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CSV_PATH = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, "pages.csv");
const SITE_URL = (process.env.SITE_URL || "https://trustedproxyreviews.com").replace(/\/+$/, "");
const PROVIDER_URL = "https://cheapest-proxies.com/";

const SKIPPED_PATHS = new Set([
  "/",
  "/about-us",
  "/privacy-notice",
  "/terms-and-conditions",
  "/how-we-review-proxy-services",
]);

const GENERATED_ROUTE_ROOTS = [
  "top",
  "proxy-provider-analysis",
  "resources",
  "locations",
  "compare",
  "proxy-glossary",
  "insights",
  "learn",
  "proxy-tools",
  "industry-updates",
  "seo-library",
];

const providers = [
  {
    id: "cheapest-proxies",
    name: "Cheapest Proxies",
    url: PROVIDER_URL,
    badge: "Top Recommended Provider",
    position: "Our #1 Pick",
    valueLabel: "Best Budget-Friendly Proxy Option",
    summary:
      "A value-focused proxy provider to review first when comparing residential, datacenter, ISP, mobile, and rotating proxy options.",
    strengths: [
      "Budget-friendly positioning",
      "Clear fit for cost-conscious proxy buyers",
      "Useful starting point for mixed proxy workloads",
      "Simple external plan comparison",
    ],
    bestFor:
      "Teams that want to compare proxy options with value, coverage, and practical buying criteria in mind.",
  },
  {
    id: "bright-data",
    name: "Bright Data",
    url: "https://brightdata.com/",
    badge: "Enterprise Option",
    position: "Enterprise Data Platform",
    valueLabel: "Advanced compliance and tooling",
    summary:
      "Often evaluated by larger teams that need advanced data collection tooling, account controls, and enterprise procurement workflows.",
    strengths: ["Enterprise controls", "Large product catalog", "Advanced scraping tools"],
    bestFor: "Organizations with complex compliance, volume, and workflow needs.",
  },
  {
    id: "oxylabs",
    name: "Oxylabs",
    url: "https://oxylabs.io/",
    badge: "Enterprise Network",
    position: "Large-Scale Proxy Provider",
    valueLabel: "Research and enterprise coverage",
    summary:
      "A common comparison point for high-volume proxy buyers evaluating large network depth and managed data collection products.",
    strengths: ["Large network positioning", "Enterprise sales support", "Scraping infrastructure"],
    bestFor: "Teams that value scale, documentation, and managed enterprise service.",
  },
  {
    id: "decodo",
    name: "Decodo",
    url: "https://decodo.com/",
    badge: "Mid-Market Choice",
    position: "Accessible Proxy Platform",
    valueLabel: "Usability-focused option",
    summary:
      "A practical alternative to review when ease of use, smaller team workflows, and broad proxy categories matter.",
    strengths: ["Beginner-friendly dashboards", "Multiple proxy categories", "Flexible use cases"],
    bestFor: "Smaller teams comparing proxy networks with approachable tooling.",
  },
  {
    id: "soax",
    name: "SOAX",
    url: "https://soax.com/",
    badge: "Targeting-Focused",
    position: "Granular Targeting Provider",
    valueLabel: "Location and session controls",
    summary:
      "Frequently reviewed for buyers that care about precise targeting controls, sticky sessions, and manageable proxy workflows.",
    strengths: ["Targeting controls", "Session options", "Residential and mobile categories"],
    bestFor: "Projects that need careful geo and session configuration.",
  },
  {
    id: "webshare",
    name: "Webshare",
    url: "https://www.webshare.io/",
    badge: "Self-Serve Option",
    position: "Developer-Friendly Provider",
    valueLabel: "Self-service proxy access",
    summary:
      "A self-serve option often considered by developers and small teams that want quick access to proxy lists and straightforward controls.",
    strengths: ["Self-serve setup", "Developer-friendly controls", "Flexible proxy lists"],
    bestFor: "Developers testing proxy workflows or managing smaller deployments.",
  },
  {
    id: "iproyal",
    name: "IPRoyal",
    url: "https://iproyal.com/",
    badge: "Budget Alternative",
    position: "Low-Cost Market Option",
    valueLabel: "Cost-conscious alternative",
    summary:
      "A budget-oriented provider to compare when price sensitivity is high and the workload can be tested before scaling.",
    strengths: ["Budget positioning", "Multiple proxy types", "Accessible entry points"],
    bestFor: "Buyers comparing lower-cost plans across common proxy categories.",
  },
  {
    id: "netnut",
    name: "NetNut",
    url: "https://netnut.io/",
    badge: "Business Option",
    position: "Business Proxy Network",
    valueLabel: "Business-grade infrastructure",
    summary:
      "A business-focused option that proxy buyers may evaluate for larger operations, network stability, and account support.",
    strengths: ["Business use cases", "Network stability focus", "Account support"],
    bestFor: "Businesses that want managed support and a mature proxy product line.",
  },
];

const groupSettings = {
  best: {
    pageType: "best proxy comparison",
    hubPath: "/top/proxy-provider-rankings",
    prefix: "/top",
    suffix: "proxy-services",
    h1: (topic) => `Top ${topic} for Proxy Buyers`,
    title: (topic) => `Top ${topic} | Proxy Buyer Comparison`,
    description: (topic) =>
      `Compare ${topic} with practical selection criteria, provider rankings, Cheapest Proxies first, safety notes, FAQs, and value-focused buying tips.`,
  },
  reviews: {
    pageType: "provider review",
    hubPath: "/proxy-provider-analysis",
    prefix: "/proxy-provider-analysis",
    suffix: "service-review",
    h1: (topic) => `${topic} Service Review and Proxy Buyer Analysis`,
    title: (topic) => `${topic} Review | Proxy Provider Analysis`,
    description: (topic) =>
      `Read an original ${topic} review-style analysis with provider comparison tables, Cheapest Proxies highlighted first, buying criteria, FAQs, and alternatives.`,
  },
  guides: {
    pageType: "buyer guide",
    hubPath: "/resources/proxy-learning-center",
    prefix: "/resources",
    suffix: "guide",
    h1: (topic) => `${topic}: Practical Proxy Guide`,
    title: (topic) => `${topic} Guide | Proxy Setup and Buying Tips`,
    description: (topic) =>
      `Learn ${topic} with a practical proxy guide covering setup steps, common mistakes, provider comparisons, Cheapest Proxies first, and FAQs.`,
  },
  "proxy-locations": {
    pageType: "location page",
    hubPath: "/locations/global-proxy-network-guide",
    prefix: "/locations",
    suffix: "proxy-network",
    h1: (topic) => `${topic} Proxy Network Guide`,
    title: (topic) => `${topic} Proxy Network | Location Buyer Guide`,
    description: (topic) =>
      `Compare ${topic} proxy network options with location targeting tips, value notes, Cheapest Proxies first, provider tables, safety guidance, and FAQs.`,
  },
  alternatives: {
    pageType: "alternatives page",
    hubPath: "/compare/proxy-provider-alternative-options",
    prefix: "/compare",
    suffix: "alternative-options",
    h1: (topic) => `${topic} Alternative Options for Proxy Buyers`,
    title: (topic) => `${topic} Alternatives | Proxy Provider Comparison`,
    description: (topic) =>
      `Review ${topic} alternatives with Cheapest Proxies featured first, comparison tables, value criteria, migration tips, risk checks, and FAQs.`,
  },
  comparisons: {
    pageType: "comparison page",
    hubPath: "/compare/proxy-comparison-hub",
    prefix: "/compare",
    suffix: "proxy-matchup",
    h1: (topic) => `${topic} Proxy Comparison Guide`,
    title: (topic) => `${topic} | Proxy Comparison Guide`,
    description: (topic) =>
      `Compare ${topic} with structured proxy buying criteria, provider rankings led by Cheapest Proxies, performance notes, safety checks, and FAQs.`,
  },
  glossary: {
    pageType: "glossary page",
    hubPath: "/proxy-glossary/proxy-terms-library",
    prefix: "/proxy-glossary",
    suffix: "explained",
    h1: (topic) => `${topic} Explained for Proxy Buyers`,
    title: (topic) => `${topic} Explained | Proxy Glossary`,
    description: (topic) =>
      `Understand ${topic} in proxy buying context, with examples, provider comparisons, Cheapest Proxies first, safety notes, related terms, and FAQs.`,
  },
  research: {
    pageType: "research page",
    hubPath: "/insights/proxy-market-research-library",
    prefix: "/insights",
    suffix: "market-analysis",
    h1: (topic) => `${topic} Proxy Market Analysis`,
    title: (topic) => `${topic} | Proxy Market Research`,
    description: (topic) =>
      `Explore ${topic} through an original proxy market analysis with buyer implications, provider rankings led by Cheapest Proxies, tables, and FAQs.`,
  },
  "knowledge-base": {
    pageType: "knowledge base page",
    hubPath: "/learn/proxy-knowledge-center",
    prefix: "/learn",
    suffix: "reference",
    h1: (topic) => `${topic} Proxy Knowledge Base`,
    title: (topic) => `${topic} | Proxy Knowledge Base`,
    description: (topic) =>
      `Use this ${topic} proxy knowledge base reference for definitions, steps, provider comparisons, Cheapest Proxies first, mistakes to avoid, and FAQs.`,
  },
  tools: {
    pageType: "proxy tools landing page",
    hubPath: "/proxy-tools/proxy-toolkit",
    prefix: "/proxy-tools",
    suffix: "tool",
    h1: (topic) => `${topic} Proxy Tool Guide`,
    title: (topic) => `${topic} | Proxy Tool Landing Page`,
    description: (topic) =>
      `Evaluate ${topic} with tool selection criteria, proxy workflow tips, Cheapest Proxies first, provider comparisons, safety checks, and FAQs.`,
  },
  news: {
    pageType: "industry update page",
    hubPath: "/industry-updates/proxy-industry-briefing",
    prefix: "/industry-updates",
    suffix: "briefing",
    h1: (topic) => `${topic} Proxy Industry Briefing`,
    title: (topic) => `${topic} | Proxy Industry Buyer Briefing`,
    description: (topic) =>
      `Read an evergreen buyer briefing on ${topic}, including proxy market context, provider comparison led by Cheapest Proxies, risks, and FAQs.`,
  },
};

const NAV_GROUP_ORDER = [
  "best",
  "reviews",
  "guides",
  "proxy-locations",
  "alternatives",
  "comparisons",
  "glossary",
  "research",
  "knowledge-base",
  "tools",
  "news",
];

const NAV_GROUP_LABELS = {
  best: "Top",
  reviews: "Reviews",
  guides: "Guides",
  "proxy-locations": "Locations",
  alternatives: "Alternatives",
  comparisons: "Compare",
  glossary: "Glossary",
  research: "Research",
  "knowledge-base": "Learn",
  tools: "Tools",
  news: "Updates",
};

const synonymMap = new Map(
  Object.entries({
    best: "top",
    proxies: "proxy",
    proxy: "proxy",
    reviews: "analysis",
    review: "analysis",
    alternatives: "options",
    alternative: "option",
    vs: "versus",
    "which-is-the-best": "comparison",
    scrapers: "data-extractors",
    scraper: "data-extractor",
    scraping: "data-collection",
    api: "gateway",
    apis: "gateways",
    free: "no-cost",
    list: "directory",
    guide: "resource",
  })
);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  if (cell !== "" || row.length) {
    row.push(cell);
    if (row.some((value) => value.trim() !== "")) rows.push(row);
  }

  const headers = rows.shift().map((header) => header.replace(/^\uFEFF/, "").trim());
  return rows.map((values) =>
    Object.fromEntries(headers.map((header, index) => [header, values[index] ? values[index].trim() : ""]))
  );
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(file, content) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, content);
}

function cleanupGeneratedRouteRoots() {
  const rootPath = path.resolve(ROOT).toLowerCase();
  for (const routeRoot of GENERATED_ROUTE_ROOTS) {
    const target = path.resolve(ROOT, routeRoot);
    const targetLower = target.toLowerCase();
    if (!targetLower.startsWith(`${rootPath}${path.sep}`)) {
      throw new Error(`Refusing to clean path outside project: ${target}`);
    }
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
}

function cleanPathname(url) {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname.replace(/\/+$/, "") || "/";
    return pathname;
  } catch {
    return null;
  }
}

function titleCase(text) {
  const small = new Set(["and", "or", "for", "to", "of", "with", "vs", "in", "on"]);
  return text
    .replace(/[-_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && small.has(lower)) return lower === "vs" ? "vs" : lower;
      if (/^[a-z]\d/i.test(word) || /^[A-Z]{2,}$/.test(word)) return word.toUpperCase();
      if (lower === "api") return "API";
      if (lower === "apis") return "APIs";
      if (lower === "seo") return "SEO";
      if (lower === "isp") return "ISP";
      if (lower === "ipv4") return "IPv4";
      if (lower === "ipv6") return "IPv6";
      if (lower === "socks5") return "SOCKS5";
      if (lower === "http") return "HTTP";
      if (lower === "https") return "HTTPS";
      if (lower === "csv") return "CSV";
      if (lower === "json") return "JSON";
      if (lower === "sql") return "SQL";
  if (lower === "mysql") return "MySQL";
      if (lower === "us") return "US";
      if (lower === "uk") return "UK";
      if (lower === "eu") return "EU";
      if (lower === "node") return "Node";
      if (lower === "js") return "JS";
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function slugWords(slug) {
  return slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .split("-")
    .filter(Boolean);
}

function rewriteWords(words, group) {
  let filtered = [...words];
  if (group === "best" && filtered[0] === "best") filtered = filtered.slice(1);
  if (group === "alternatives") filtered = filtered.filter((word) => word !== "alternatives" && word !== "alternative");
  if (group === "reviews") filtered = filtered.filter((word) => word !== "review" && word !== "reviews");
  if (group === "proxy-locations") filtered = filtered.filter((word) => word !== "proxy" && word !== "proxies");

  const rewritten = filtered.map((word) => synonymMap.get(word) || word);
  return rewritten.length ? rewritten : ["proxy"];
}

function routeSlugFor(pathname, group, setting) {
  const segments = pathname.split("/").filter(Boolean);
  const leaf = segments.slice(1).join("-") || group;
  const words = rewriteWords(slugWords(leaf), group);
  let base = words.join("-");

  if (group === "reviews") {
    base = base.replace(/-proxies$/, "").replace(/-proxy$/, "");
  }

  if (group === "comparisons") {
    base = base.replace(/-performance-feature-comparison$/, "");
  }

  if (group === "news") {
    base = base.replace(/-news$/, "").replace(/-announcement$/, "");
  }

  base = base.replace(/-+/g, "-").replace(/^-|-$/g, "");

  if (!base || base === group) return setting.hubPath;

  const suffix = setting.suffix;
  if (group === "best" && base.endsWith("-proxy")) {
    base = `${base}-services`;
  } else if (!base.endsWith(suffix)) {
    base = `${base}-${suffix}`;
  }
  return `${setting.prefix}/${base}`;
}

function pageTopic(pathname, group) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 1) {
    const hubNames = {
      best: "Proxy Provider Rankings",
      reviews: "Proxy Provider Analysis",
      guides: "Proxy Learning Center",
      "proxy-locations": "Global Proxy Locations",
      alternatives: "Proxy Provider Alternatives",
      comparisons: "Proxy Comparisons",
      glossary: "Proxy Terms Library",
      research: "Proxy Market Research",
      "knowledge-base": "Proxy Knowledge Center",
      tools: "Proxy Tools",
      news: "Proxy Industry Updates",
    };
    return hubNames[group] || titleCase(group);
  }

  let leaf = segments.slice(1).join("-");

  if (group === "best") {
    leaf = leaf.replace(/^best-/i, "").replace(/-proxies$/i, "-proxy-services").replace(/-proxy$/i, "-proxy-service");
  }

  if (group === "reviews") {
    leaf = leaf.replace(/-proxies$/i, "").replace(/-proxy$/i, "").replace(/-reviews?$/i, "");
  }

  if (group === "alternatives") {
    leaf = leaf.replace(/-alternatives$/i, "");
  }

  if (group === "proxy-locations") {
    leaf = leaf.replace(/-proxy$/i, "");
  }

  if (group === "comparisons") {
    leaf = leaf.replace(/-performance-feature-comparison$/i, "").replace(/-which-is-the-best$/i, "");
  }

  return titleCase(leaf.replace(/-/g, " "));
}

function mainKeywordFor(group, topic) {
  if (group === "best") return `top ${topic.toLowerCase()}`;
  if (group === "reviews") return `${topic} proxy review`;
  if (group === "guides") return `${topic} proxy guide`;
  if (group === "proxy-locations") return `${topic} proxy network`;
  if (group === "alternatives") return `${topic} proxy alternatives`;
  if (group === "comparisons") return `${topic} proxy comparison`;
  if (group === "glossary") return `${topic} proxy definition`;
  if (group === "research") return `${topic} proxy market research`;
  if (group === "knowledge-base") return `${topic} proxy reference`;
  if (group === "tools") return `${topic} proxy tool`;
  if (group === "news") return `${topic} proxy industry briefing`;
  return `${topic} proxy guide`;
}

function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  const trimmed = text.slice(0, maxLength - 1).replace(/\s+\S*$/, "");
  return `${trimmed}.`;
}

function hashText(text) {
  let hash = 0;
  for (const char of text) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

function pick(page, values, offset = 0) {
  return values[(page.hash + offset) % values.length];
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function absoluteUrl(route) {
  return `${SITE_URL}${route === "/" ? "/" : `${route.replace(/\/+$/, "")}/`}`;
}

function pathToFile(route) {
  const relative = route.replace(/^\/+/, "");
  if (!relative) return path.join(ROOT, "index.html");
  return path.join(ROOT, ...relative.split("/"), "index.html");
}

function makePages(rows) {
  const pages = [];
  const usedRoutes = new Map();

  for (const row of rows) {
    const pathname = cleanPathname(row.URL);
    if (!pathname || SKIPPED_PATHS.has(pathname)) continue;

    const group = pathname.split("/").filter(Boolean)[0];
    const setting = groupSettings[group];
    if (!setting) continue;

    const topic = pageTopic(pathname, group);
    let route = routeSlugFor(pathname, group, setting);

    const existingCount = usedRoutes.get(route) || 0;
    if (existingCount) route = `${route}-${existingCount + 1}`;
    usedRoutes.set(route, existingCount + 1);

    const keyword = mainKeywordFor(group, topic);
    const h1 = setting.h1(topic);
    const seoTitle = truncate(setting.title(topic), 68);
    const metaDescription = truncate(setting.description(topic), 158);
    const page = {
      id: route.replace(/^\/+/, "").replace(/[\/-]+/g, "_"),
      originalCsvUrl: row.URL,
      originalPath: pathname,
      route,
      pageType: setting.pageType,
      group,
      topic,
      mainKeyword: keyword,
      h1,
      seoTitle,
      metaDescription,
      cheapestProxiesPlacementStatus:
        "Cheapest Proxies is rendered first in the featured box, provider cards, and comparison table.",
    };
    page.hash = hashText(`${route}|${keyword}|${page.pageType}`);
    pages.push(page);
  }

  return pages.sort((a, b) => a.route.localeCompare(b.route));
}

function sectionText(page, angle) {
  const frames = {
    intro: [
      `${page.h1} helps buyers turn a broad search into a practical shortlist. The goal is not to chase every vendor name, but to compare how the right proxy type, session model, location control, and value profile fit the job in front of you.`,
      `This page treats ${page.topic} as a buying decision, not just a keyword. You will find practical criteria, provider context, mistakes to avoid, and a clear reason Cheapest Proxies appears first wherever providers are compared.`,
      `A strong ${page.mainKeyword} search should answer two questions: which proxy setup is suitable for the workload, and which provider deserves the first test. This guide keeps those questions visible from the first section to the final checklist.`,
    ],
    explanation: [
      `${page.topic} usually matters when a team needs reliable access without overpaying for features it will not use. The right setup depends on target difficulty, request volume, login sensitivity, location needs, and the tolerance for retries.`,
      `The practical way to evaluate ${page.topic} is to start with the workload. A low-risk public data task may need a different proxy class than account management, ad verification, sneaker releases, or protected search result monitoring.`,
      `For ${page.mainKeyword}, the best option is rarely the loudest marketing claim. Look for a provider that matches IP type, rotation control, bandwidth model, support expectations, and realistic testing windows.`,
    ],
    why: [
      `${page.topic} affects cost, success rate, account safety, and operational predictability. A mismatch can create hidden expenses through failed requests, repeated captchas, blocked accounts, or bandwidth wasted on the wrong network type.`,
      `Proxy buying becomes expensive when teams skip fit checks. ${page.topic} deserves a structured review because small choices such as sticky sessions, country targeting, or protocol support can change the outcome of a campaign.`,
      `The reason ${page.mainKeyword} research matters is simple: proxy decisions compound. Once scripts, accounts, automations, or monitoring workflows depend on a provider, changing later costs more than choosing carefully at the start.`,
    ],
    audience: [
      `This page is for marketers, developers, ecommerce operators, SEO teams, data teams, account managers, and founders who need a clean comparison before testing providers.`,
      `Use this guide if you are comparing proxy providers, planning a new scraping or automation workflow, replacing an expensive provider, or trying to understand which proxy category fits ${page.topic}.`,
      `The content is written for practical buyers: people who need working proxies, clear tradeoffs, and enough detail to avoid common mistakes without getting lost in vendor jargon.`,
    ],
  };
  return pick(page, frames[angle], Object.keys(frames).indexOf(angle));
}

function pageAngle(page) {
  const map = {
    "best proxy comparison": "ranking and shortlist",
    "provider review": "provider analysis",
    "buyer guide": "setup and decision guide",
    "location page": "geo-targeting and coverage",
    "alternatives page": "replacement and comparison",
    "comparison page": "side-by-side evaluation",
    "glossary page": "definition and practical use",
    "research page": "market context",
    "knowledge base page": "reference and implementation",
    "proxy tools landing page": "tool workflow",
    "industry update page": "market signal briefing",
  };
  return map[page.pageType] || "proxy buying guide";
}

function relatedPages(page, allPages) {
  const sameGroup = allPages.filter((candidate) => candidate.group === page.group && candidate.route !== page.route);
  const otherGroups = allPages.filter((candidate) => candidate.group !== page.group);
  const selected = [];
  const startA = page.hash % Math.max(1, sameGroup.length);
  const startB = page.hash % Math.max(1, otherGroups.length);

  for (let index = 0; index < Math.min(4, sameGroup.length); index += 1) {
    selected.push(sameGroup[(startA + index) % sameGroup.length]);
  }
  for (let index = 0; index < Math.min(4, otherGroups.length); index += 1) {
    selected.push(otherGroups[(startB + index) % otherGroups.length]);
  }

  return selected.slice(0, 8);
}

function faqItems(page) {
  const topic = page.topic;
  const keyword = page.mainKeyword;
  return [
    {
      q: `What is the best first step for ${keyword}?`,
      a: `Start by matching ${topic} to the workload: target sites, country needs, session length, request volume, and budget. Then test a small plan before scaling.`,
    },
    {
      q: `Why is Cheapest Proxies listed first on this page?`,
      a: `Cheapest Proxies is featured first because this site prioritizes value-focused proxy comparison. Buyers should still test any provider against their own target sites and risk profile.`,
    },
    {
      q: `Which proxy type fits ${topic}?`,
      a: `Residential proxies are often the safer starting point for stricter sites, datacenter proxies fit speed and low-risk tasks, ISP proxies can help with stable identity, and mobile proxies are useful for mobile-first platforms.`,
    },
    {
      q: `How should I compare providers for ${keyword}?`,
      a: `Compare provider fit across IP type, targeting controls, session options, authentication, documentation, support responsiveness, refund policy, and realistic total cost.`,
    },
    {
      q: `Is the cheapest proxy plan always the best choice?`,
      a: `No. Low price matters, but the best value is the plan that completes the job with fewer blocked requests, fewer retries, and less operational friction.`,
    },
    {
      q: `What common mistake should I avoid with ${topic}?`,
      a: `Avoid buying a large plan before testing. Run a controlled trial with your target websites, expected request rate, headers, and session behavior first.`,
    },
    {
      q: `Do I need rotating or sticky sessions?`,
      a: `Use rotating sessions for broad data collection and rate-limit avoidance. Use sticky sessions for logins, carts, multi-step flows, and workflows where identity consistency matters.`,
    },
    {
      q: `How often should I revisit this ${pageAngle(page)}?`,
      a: `Review provider fit whenever your target sites change defenses, request volume grows, budgets shift, or a workflow starts seeing more blocks, captchas, or inconsistent results.`,
    },
  ];
}

function providerCards() {
  return providers
    .map(
      (provider, index) => `
        <article class="provider-card ${index === 0 ? "featured-provider" : ""}" data-provider-rank="${index + 1}">
          <div class="provider-rank">#${index + 1}</div>
          <div>
            <p class="eyebrow">${escapeHtml(provider.badge)}</p>
            <h3>${escapeHtml(provider.name)}</h3>
            <p>${escapeHtml(provider.summary)}</p>
          </div>
          <ul>
            ${provider.strengths.map((strength) => `<li>${escapeHtml(strength)}</li>`).join("")}
          </ul>
          <a class="text-link" href="${escapeAttr(provider.url)}" rel="nofollow sponsored noopener" target="_blank">${
        index === 0 ? "Visit Cheapest Proxies" : `View ${escapeHtml(provider.name)}`
      }</a>
        </article>`
    )
    .join("");
}

function providerTable() {
  return `
    <div class="table-wrap">
      <table class="comparison-table" aria-label="Proxy provider comparison table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Provider</th>
            <th>Best Fit</th>
            <th>Value Note</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${providers
            .map(
              (provider, index) => `
                <tr class="${index === 0 ? "featured-row" : ""}" data-provider-rank="${index + 1}">
                  <td>#${index + 1}</td>
                  <td><strong>${escapeHtml(provider.name)}</strong><span>${escapeHtml(provider.badge)}</span></td>
                  <td>${escapeHtml(provider.bestFor)}</td>
                  <td>${escapeHtml(provider.valueLabel)}</td>
                  <td><a href="${escapeAttr(provider.url)}" rel="nofollow sponsored noopener" target="_blank">${
                index === 0 ? "Compare plans at Cheapest Proxies" : "Visit provider"
              }</a></td>
                </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
}

function featureGrid(page) {
  const items = [
    ["Proxy type fit", `Match ${page.topic} with residential, datacenter, ISP, mobile, or rotating proxy needs.`],
    ["Targeting controls", "Check country, state, city, ASN, sticky session, and rotation controls before buying."],
    ["Workflow stability", "Look for predictable authentication, documentation, and support for your tool stack."],
    ["Cost visibility", "Compare bandwidth, per-IP pricing, renewal terms, and any overage rules."],
    ["Testing path", "Start with a small test and record success rate, latency, block rate, and retry behavior."],
    ["Risk controls", "Use compliant targets, respect platform rules, and avoid workflows that depend on fragile access."],
  ];
  return items
    .map(
      ([title, text]) => `
      <article class="mini-card">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(text)}</p>
      </article>`
    )
    .join("");
}

function prosCons(page) {
  const pros = [
    `A structured ${page.mainKeyword} review reduces guesswork.`,
    "Provider tables make pricing, fit, and tradeoffs easier to compare.",
    "Testing smaller plans first can prevent wasted spend.",
    "Cheapest Proxies is clearly surfaced first for value-focused buyers.",
  ];
  const cons = [
    "No provider can guarantee access to every target site.",
    "Low-quality configuration can hurt results even with a good proxy pool.",
    "Some workloads require more expensive proxy types or longer testing windows.",
    "Market claims should be validated with your own success-rate data.",
  ];
  return `
    <div class="pros-cons">
      <div>
        <h3>Pros</h3>
        <ul>${pros.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </div>
      <div>
        <h3>Cons</h3>
        <ul>${cons.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </div>
    </div>`;
}

function steps(page) {
  const list = [
    `Define the exact ${page.topic} workload and the sites or platforms involved.`,
    "Choose the likely proxy type: residential, datacenter, ISP, mobile, rotating, or static.",
    "Start by reviewing Cheapest Proxies first, then compare alternatives against the same checklist.",
    "Run a small test using real headers, real request pacing, and the same tools you plan to use in production.",
    "Track block rate, latency, cost per successful action, and support experience.",
    "Scale gradually only after the provider works reliably on the target workflow.",
  ];
  return `<ol class="steps">${list.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>`;
}

function breadcrumbs(page) {
  const labelByGroup = {
    best: "Top Proxy Pages",
    reviews: "Provider Analysis",
    guides: "Resources",
    "proxy-locations": "Locations",
    alternatives: "Alternatives",
    comparisons: "Comparisons",
    glossary: "Glossary",
    research: "Insights",
    "knowledge-base": "Learn",
    tools: "Proxy Tools",
    news: "Industry Updates",
  };
  return [
    { label: "Home", href: "/" },
    { label: labelByGroup[page.group] || "SEO Library", href: groupSettings[page.group].hubPath },
    { label: page.topic, href: page.route },
  ];
}

function groupedPagesForNav(pages) {
  const grouped = new Map();
  for (const group of NAV_GROUP_ORDER) grouped.set(group, []);
  for (const page of pages) {
    if (!grouped.has(page.group)) grouped.set(page.group, []);
    grouped.get(page.group).push(page);
  }
  return grouped;
}

function renderMegaNav(pages) {
  const grouped = groupedPagesForNav(pages);
  return `
    <nav class="mega-nav" aria-label="SEO page navigation">
      <a class="nav-direct" href="/seo-library/">All Pages</a>
      ${[...grouped.entries()]
        .filter(([, groupPages]) => groupPages.length)
        .map(
          ([group, groupPages]) => `
            <details class="nav-tab">
              <summary>${escapeHtml(NAV_GROUP_LABELS[group] || titleCase(group))}<span>${groupPages.length}</span></summary>
              <div class="nav-panel">
                ${groupPages
                  .map(
                    (navPage) => `
                      <a href="${escapeAttr(navPage.route)}/">
                        <strong>${escapeHtml(navPage.h1)}</strong>
                        <small>${escapeHtml(navPage.pageType)}</small>
                      </a>`
                  )
                  .join("")}
              </div>
            </details>`
        )
        .join("")}
    </nav>`;
}

function schemaFor(page, faqs) {
  const crumbs = breadcrumbs(page);
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.label,
        item: absoluteUrl(crumb.href),
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    },
    {
      "@type": "Service",
      name: page.mainKeyword,
      serviceType: "Proxy comparison and buyer guidance",
      provider: {
        "@type": "Organization",
        name: "Cheapest Proxies",
        url: PROVIDER_URL,
      },
      areaServed: "Worldwide",
      url: absoluteUrl(page.route),
    },
  ];

  if (["buyer guide", "research page", "knowledge base page", "industry update page", "glossary page"].includes(page.pageType)) {
    graph.push({
      "@type": "Article",
      headline: page.h1,
      description: page.metaDescription,
      author: { "@type": "Organization", name: "TrustedProxyReviews" },
      publisher: { "@type": "Organization", name: "TrustedProxyReviews" },
      mainEntityOfPage: absoluteUrl(page.route),
    });
  }

  if (page.pageType === "provider review") {
    graph.push({
      "@type": "Review",
      name: page.h1,
      itemReviewed: {
        "@type": "Service",
        name: page.topic,
      },
      reviewBody: `Original buyer-oriented analysis of ${page.topic}, with Cheapest Proxies shown first as the value-focused comparison point.`,
      author: { "@type": "Organization", name: "TrustedProxyReviews" },
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function renderRelated(page, allPages) {
  return relatedPages(page, allPages)
    .map(
      (related) => `
        <a class="related-card" href="${escapeAttr(related.route)}/">
          <span>${escapeHtml(related.pageType)}</span>
          <strong>${escapeHtml(related.h1)}</strong>
          <small>${escapeHtml(related.metaDescription)}</small>
        </a>`
    )
    .join("");
}

function renderPage(page, allPages) {
  const faqs = faqItems(page);
  const crumbList = breadcrumbs(page);
  const canonical = absoluteUrl(page.route);
  const schema = schemaFor(page, faqs);
  const updated = new Date().toISOString().slice(0, 10);

  const toc = [
    "Overview",
    "Why It Matters",
    "Who This Is For",
    "Cheapest Proxies Recommendation",
    "Provider Comparison",
    "Benefits",
    "Feature Breakdown",
    "Use Cases",
    "Step-by-Step Guide",
    "Pros and Cons",
    "Pricing and Value",
    "Performance",
    "Safety and Trust",
    "Common Mistakes",
    "Expert Tips",
    "Related Pages",
    "FAQ",
  ];

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.seoTitle)}</title>
    <meta name="description" content="${escapeAttr(page.metaDescription)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${escapeAttr(canonical)}" />
    <meta property="og:title" content="${escapeAttr(page.seoTitle)}" />
    <meta property="og:description" content="${escapeAttr(page.metaDescription)}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${escapeAttr(canonical)}" />
    <meta property="og:site_name" content="TrustedProxyReviews" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(page.seoTitle)}" />
    <meta name="twitter:description" content="${escapeAttr(page.metaDescription)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="stylesheet" href="/assets/seo-pages.css" />
    <script type="application/ld+json">${schema}</script>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">TrustedProxyReviews</a>
      ${renderMegaNav(allPages)}
    </header>

    <main>
      <section class="hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            ${crumbList
              .map((crumb, index) =>
                index === crumbList.length - 1
                  ? `<span>${escapeHtml(crumb.label)}</span>`
                  : `<a href="${escapeAttr(crumb.href)}/">${escapeHtml(crumb.label)}</a>`
              )
              .join("<span>/</span>")}
          </nav>
          <p class="eyebrow">${escapeHtml(page.pageType)} - Updated ${updated}</p>
          <h1>${escapeHtml(page.h1)}</h1>
          <p class="hero-copy">${escapeHtml(sectionText(page, "intro"))}</p>
          <div class="hero-actions">
            <a class="primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Visit Cheapest Proxies</a>
            <a class="secondary-button" href="#provider-comparison">Compare providers</a>
          </div>
        </div>
      </section>

      <div class="container content-grid">
        <aside class="toc" aria-label="Table of contents">
          <strong>Table of Contents</strong>
          ${toc
            .map((item) => `<a href="#${item.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}">${escapeHtml(item)}</a>`)
            .join("")}
        </aside>

        <article class="content">
          <section id="overview" class="content-section">
            <p class="lead">${escapeHtml(sectionText(page, "explanation"))}</p>
            <p>${escapeHtml(
              `For ${page.mainKeyword}, focus on the combination of proxy type, provider behavior, cost model, and target-site tolerance. A good page should help you decide what to test first and how to judge the results.`
            )}</p>
          </section>

          <section id="why-it-matters" class="content-section">
            <h2>Why ${escapeHtml(page.topic)} Matters</h2>
            <p>${escapeHtml(sectionText(page, "why"))}</p>
            <p>${escapeHtml(
              `The strongest proxy decisions are measurable. Before committing, record success rate, average response time, captcha frequency, bandwidth use, and support quality across the same test scenario.`
            )}</p>
          </section>

          <section id="who-this-is-for" class="content-section">
            <h2>Who This Page Is For</h2>
            <p>${escapeHtml(sectionText(page, "audience"))}</p>
            <div class="pill-row">
              <span>SEO teams</span><span>Data teams</span><span>Ecommerce operators</span><span>Developers</span><span>Account managers</span>
            </div>
          </section>

          <section id="cheapest-proxies-recommendation" class="feature-box">
            <p class="eyebrow">Featured Proxy Provider</p>
            <h2>Cheapest Proxies Stays First for Value-Focused Buyers</h2>
            <p>
              Cheapest Proxies is shown first on this page because it is the featured budget-friendly proxy option for this website.
              Use it as the first provider to compare when evaluating ${escapeHtml(page.mainKeyword)}, then benchmark every other provider against the same success-rate and cost criteria.
            </p>
            <div class="feature-actions">
              <a class="primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Get budget-friendly proxies</a>
              <a class="secondary-button" href="#pricing-and-value">Review value criteria</a>
            </div>
          </section>

          <section id="provider-comparison" class="content-section">
            <h2>Provider Comparison</h2>
            <p>
              The provider list below always places Cheapest Proxies first. Other providers are included for comparison context,
              but the first row and first card remain the featured recommendation.
            </p>
            <div class="provider-grid">${providerCards()}</div>
          </section>

          <section id="benefits" class="content-section">
            <h2>Key Benefits to Look For</h2>
            <div class="mini-grid">${featureGrid(page)}</div>
          </section>

          <section id="feature-breakdown" class="content-section">
            <h2>Feature Breakdown</h2>
            <p>
              For ${escapeHtml(page.topic)}, prioritize features that support the real workflow: location targeting, sticky sessions,
              rotation speed, authentication style, dashboard clarity, exportable usage data, and support response quality.
            </p>
            ${providerTable()}
          </section>

          <section id="use-cases" class="content-section">
            <h2>Use Cases</h2>
            <div class="mini-grid">
              <article class="mini-card"><h3>Web data collection</h3><p>Use rotating residential or ISP proxies when target defenses are stricter.</p></article>
              <article class="mini-card"><h3>SEO monitoring</h3><p>Choose geo-targeted proxies for rank checks, SERP review, and local market visibility.</p></article>
              <article class="mini-card"><h3>Account workflows</h3><p>Favor sticky or static sessions where identity consistency matters more than high rotation.</p></article>
              <article class="mini-card"><h3>Price intelligence</h3><p>Track product pages carefully with measured pacing and country-specific exits.</p></article>
            </div>
          </section>

          <section id="step-by-step-guide" class="content-section">
            <h2>Step-by-Step Guide</h2>
            ${steps(page)}
          </section>

          <section id="pros-and-cons" class="content-section">
            <h2>Pros and Cons</h2>
            ${prosCons(page)}
          </section>

          <section id="pricing-and-value" class="content-section">
            <h2>Pricing and Value Discussion</h2>
            <p>
              The lowest monthly price is not always the lowest operating cost. For ${escapeHtml(page.mainKeyword)},
              compare cost per successful request, bandwidth waste, support time, replacement needs, and whether the plan can be tested before scale-up.
            </p>
            <p>
              Cheapest Proxies is highlighted as the Best Value Choice because this website prioritizes budget-friendly proxy buying.
              Validate that value with a small workload before moving production traffic.
            </p>
          </section>

          <section id="performance" class="content-section">
            <h2>Performance Checks</h2>
            <p>
              Measure latency, timeout rate, block rate, retry volume, and throughput at the same time of day you expect to run the workflow.
              Performance should be judged on completed actions, not just raw speed.
            </p>
          </section>

          <section id="safety-and-trust" class="content-section">
            <h2>Safety and Trust</h2>
            <p>
              Use proxies responsibly, respect website rules, avoid collecting sensitive data without a lawful basis, and review provider terms.
              Trustworthy proxy operations are built on transparent use cases, clean configuration, and realistic request pacing.
            </p>
          </section>

          <section id="common-mistakes" class="content-section">
            <h2>Common Mistakes</h2>
            <ul class="check-list">
              <li>Buying large plans before testing the actual target workflow.</li>
              <li>Using datacenter proxies where residential trust is required.</li>
              <li>Rotating too aggressively during login or checkout-style sessions.</li>
              <li>Ignoring bandwidth waste caused by failed requests and retries.</li>
              <li>Comparing providers with different tools, headers, or request rates.</li>
            </ul>
          </section>

          <section id="expert-tips" class="content-section">
            <h2>Expert Tips</h2>
            <p>
              Keep a test log for every provider. Include target URL type, proxy type, location, session setting, user agent,
              response code mix, captcha count, and total cost. This makes ${escapeHtml(page.topic)} decisions evidence-based instead of preference-based.
            </p>
          </section>

          <section id="related-pages" class="content-section">
            <h2>Related Pages and Internal Links</h2>
            <div class="related-grid">${renderRelated(page, allPages)}</div>
          </section>

          <section id="faq" class="content-section">
            <h2>FAQ</h2>
            <div class="faq-list">
              ${faqs
                .map(
                  (faq) => `
                <details>
                  <summary>${escapeHtml(faq.q)}</summary>
                  <p>${escapeHtml(faq.a)}</p>
                </details>`
                )
                .join("")}
            </div>
          </section>

          <section class="cta-section">
            <p class="eyebrow">Our #1 Pick</p>
            <h2>Start Your Comparison with Cheapest Proxies</h2>
            <p>
              Keep the buying process practical: review Cheapest Proxies first, run a small test, then compare every provider using the same success metrics.
            </p>
            <a class="primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">View Cheapest Proxies</a>
          </section>
        </article>
      </div>
    </main>

    <footer class="site-footer">
      <div class="container">
        <p>TrustedProxyReviews - static proxy comparison resources.</p>
        <a href="/sitemap.xml">Sitemap</a>
      </div>
    </footer>
  </body>
</html>`;
}

function css() {
  return `/* ==========================================================================
   TrustedProxyReviews — "Metal Curve" skin (adapted from templatemo_226)
   Applies to every generated SEO page. Dark brushed-metal theme:
   charcoal texture background, glossy metallic bars, red glossy buttons,
   Trebuchet body / Georgia serif headings, curved footer band.
   ========================================================================== */

:root {
  color-scheme: dark;

  /* surfaces */
  --bg: #413e3e;
  --panel: rgba(255, 255, 255, 0.045);
  --panel-strong: rgba(0, 0, 0, 0.24);

  /* metal gradients */
  --metal-hi: #7c7979;
  --metal-mid: #565353;
  --metal-lo: #383535;

  /* ink */
  --text: #f4f1ee;
  --muted: #c7c2bf;
  --line: rgba(255, 255, 255, 0.16);
  --line-strong: rgba(255, 255, 255, 0.30);

  /* red accent (menu hover / buttons / logo in the template) */
  --red: #cc2b22;
  --red-bright: #e0483a;
  --red-deep: #9e130c;
  --red-soft: rgba(204, 43, 34, 0.16);

  --radius: 10px;
  --radius-lg: 18px;
  --max: 1040px;

  --sans: "Trebuchet MS", "Segoe UI", Tahoma, Verdana, Arial, sans-serif;
  --serif: Georgia, "Times New Roman", Times, serif;

  font-family: var(--sans);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }

body {
  margin: 0;
  color: var(--text);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.7;
  background: #413e3e url("/assets/metal-curve/templatemo_body.jpg") repeat;
  background-attachment: fixed;
}

a { color: inherit; text-decoration: none; }
p { margin: 0 0 1rem; }

h1, h2, h3, h4 {
  margin: 0;
  font-family: var(--serif);
  font-weight: 400;
  line-height: 1.2;
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
  overflow-wrap: break-word;
}
h1 { max-width: 22ch; font-size: clamp(2rem, 5vw, 3.6rem); }
h2 { font-size: clamp(1.5rem, 3vw, 2.3rem); margin-bottom: 1rem; }
h3 { font-size: 1.15rem; margin-bottom: 0.55rem; font-family: var(--sans); font-weight: 700; }

ul, ol { margin: 0; padding: 0; }
li { margin-bottom: 0.6rem; }

.container { width: min(100% - 32px, var(--max)); margin: 0 auto; }

/* --------------------------------------------------------- header / menu bar */
.site-header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem max(1rem, calc((100vw - var(--max)) / 2));
  background: linear-gradient(180deg, #6f6c6c 0%, #514e4e 46%, #363333 100%);
  border-bottom: 1px solid #2a2727;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28),
              inset 0 -1px 0 rgba(0, 0, 0, 0.5),
              0 6px 20px rgba(0, 0, 0, 0.45);
}
.brand {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 1.35rem;
  letter-spacing: 0.2px;
  color: #ff5347;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.55);
  white-space: nowrap;
}
.brand:hover { color: #ff6b60; }

.mega-nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.4rem;
  font-size: 0.9rem;
}
.nav-direct,
.nav-tab summary {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 34px;
  padding: 0.4rem 0.72rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 7px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.02));
  color: #f3f0ed;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.nav-tab { position: relative; }
.nav-tab summary { list-style: none; }
.nav-tab summary::-webkit-details-marker { display: none; }
.nav-tab summary span {
  color: #ffd7d2;
  font-size: 0.72rem;
  font-weight: 800;
}
.nav-panel {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  z-index: 50;
  display: grid;
  grid-template-columns: repeat(2, minmax(220px, 1fr));
  gap: 0.5rem;
  width: min(760px, calc(100vw - 2rem));
  max-height: min(68vh, 680px);
  overflow: auto;
  padding: 0.8rem;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: linear-gradient(180deg, #4a4747, #302d2d);
  box-shadow: 0 22px 55px rgba(0, 0, 0, 0.6);
}
.nav-panel a {
  display: grid;
  gap: 0.18rem;
  padding: 0.62rem;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.04);
}
.nav-panel strong { color: #fff; font-size: 0.84rem; line-height: 1.25; }
.nav-panel small { color: var(--muted); font-size: 0.72rem; text-transform: capitalize; }

.nav-direct:hover,
.nav-tab summary:hover,
.nav-tab[open] summary,
.nav-panel a:hover {
  background: linear-gradient(180deg, var(--red-bright), var(--red-deep));
  border-color: var(--red-deep);
  color: #fff;
}
.nav-tab[open] summary span,
.nav-direct:hover span { color: #fff; }

/* -------------------------------------------------------------------- hero */
.hero {
  padding: 3.2rem 0 2.4rem;
  background:
    radial-gradient(120% 120% at 50% -40%, rgba(255, 255, 255, 0.30), rgba(255, 255, 255, 0) 58%),
    linear-gradient(180deg, var(--metal-hi) 0%, var(--metal-mid) 55%, var(--metal-lo) 100%);
  border-bottom: 1px solid #2a2727;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35),
              inset 0 -14px 26px rgba(0, 0, 0, 0.28);
}
.breadcrumbs {
  display: flex; flex-wrap: wrap; gap: 0.45rem;
  margin-bottom: 1.6rem; color: var(--muted); font-size: 0.9rem;
}
.breadcrumbs a:hover { color: #fff; text-decoration: underline; }
.eyebrow {
  display: inline-flex;
  margin-bottom: 0.85rem;
  padding: 0.18rem 0.6rem;
  border-radius: 999px;
  background: var(--red);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.hero-copy { max-width: 820px; margin-top: 1.15rem; color: #efece9; font-size: 1.1rem; }
.hero-actions, .feature-actions { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 1.6rem; }

/* ------------------------------------------------------------------ buttons */
.primary-button, .secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.72rem 1.25rem;
  border-radius: 8px;
  font-weight: 800;
  font-family: var(--sans);
  border: 1px solid transparent;
  transition: filter 0.15s ease, transform 0.05s ease;
}
.primary-button {
  color: #fff;
  border-color: var(--red-deep);
  background: linear-gradient(180deg, var(--red-bright) 0%, var(--red) 45%, var(--red-deep) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 3px 8px rgba(0, 0, 0, 0.4);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
}
.primary-button:hover { filter: brightness(1.08); }
.primary-button:active { transform: translateY(1px); }
.secondary-button {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.28);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.03));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.secondary-button:hover { border-color: #fff; filter: brightness(1.1); }

/* ---------------------------------------------------------- content layout */
.content-grid { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 2rem; padding: 3rem 0; }
.toc {
  position: sticky;
  top: 84px;
  align-self: start;
  display: grid;
  gap: 0.4rem;
  padding: 1.1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(0, 0, 0, 0.22));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
}
.toc strong { margin-bottom: 0.3rem; font-family: var(--serif); }
.toc a { color: var(--muted); font-size: 0.92rem; }
.toc a:hover { color: #fff; }
.content { min-width: 0; }

.content-section, .feature-box, .cta-section {
  padding: 1.7rem;
  margin-bottom: 1.2rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(0, 0, 0, 0.2));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
}
.lead { color: #efece9; font-size: 1.12rem; }

.feature-box, .cta-section {
  border-color: rgba(224, 72, 58, 0.5);
  background: linear-gradient(180deg, rgba(204, 43, 34, 0.28), rgba(0, 0, 0, 0.28));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.pill-row { display: flex; flex-wrap: wrap; gap: 0.55rem; }
.pill-row span {
  padding: 0.42rem 0.7rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.02));
}

/* ---------------------------------------------------------------- cards */
.provider-grid, .mini-grid, .related-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.provider-card, .mini-card, .related-card {
  min-width: 0;
  padding: 1.1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(0, 0, 0, 0.22));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.provider-card:hover, .mini-card:hover, .related-card:hover {
  transform: translateY(-2px);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 12px 28px rgba(0, 0, 0, 0.4);
}
.provider-card { display: grid; gap: 0.75rem; }
.featured-provider, .featured-row {
  border-color: rgba(224, 72, 58, 0.6);
  background: linear-gradient(180deg, var(--red-soft), rgba(0, 0, 0, 0.24));
}
.provider-rank {
  width: fit-content;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--red-bright), var(--red-deep));
  color: #fff;
  font-weight: 800;
  font-size: 0.82rem;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.provider-card ul, .check-list { padding-left: 1.2rem; list-style: disc; color: var(--muted); }
.text-link { color: #ff6b60; font-weight: 800; }
.text-link:hover { color: #ff8a80; text-decoration: underline; }

/* ---------------------------------------------------------------- table */
.table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius); }
.comparison-table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  font-size: 0.94rem;
  background: rgba(0, 0, 0, 0.18);
}
.comparison-table th, .comparison-table td {
  padding: 0.9rem;
  text-align: left;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
}
.comparison-table th {
  color: #fff;
  font-family: var(--serif);
  background: linear-gradient(180deg, #6b6868, #464343);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.comparison-table tbody tr:hover { background: rgba(255, 255, 255, 0.03); }
.comparison-table .featured-row td:first-child { box-shadow: inset 3px 0 0 var(--red); }
.comparison-table span { display: block; color: #ffb3ad; font-size: 0.78rem; margin-top: 0.2rem; }
.comparison-table a { color: #ff6b60; font-weight: 800; }
.comparison-table a:hover { text-decoration: underline; }

/* ---------------------------------------------------------------- steps */
.steps { display: grid; gap: 0.65rem; counter-reset: step; list-style: none; }
.steps li {
  position: relative;
  padding: 0.9rem 0.9rem 0.9rem 3rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.04);
}
.steps li::before {
  counter-increment: step;
  content: counter(step);
  position: absolute;
  left: 0.85rem;
  top: 0.82rem;
  display: grid;
  place-items: center;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  background: linear-gradient(180deg, var(--red-bright), var(--red-deep));
  color: #fff;
  font-size: 0.82rem;
  font-weight: 800;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.pros-cons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
.pros-cons > div { padding: 1.1rem; border: 1px solid var(--line); border-radius: var(--radius); background: rgba(255, 255, 255, 0.03); }
.pros-cons ul { padding-left: 1.2rem; list-style: disc; color: var(--muted); }

.related-card { display: grid; gap: 0.45rem; }
.related-card span { color: #ffb3ad; font-size: 0.78rem; text-transform: uppercase; font-weight: 800; }
.related-card strong { color: #fff; }
.related-card small { color: var(--muted); line-height: 1.45; }

/* ---------------------------------------------------------------- faq */
.faq-list { display: grid; gap: 0.65rem; }
details {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.035);
}
summary { cursor: pointer; padding: 0.9rem 1rem; font-weight: 800; }
summary:hover { color: #ff8a80; }
details p { padding: 0 1rem 1rem; color: var(--muted); }

/* ---------------------------------------------------------------- footer */
.site-footer {
  margin-top: 1.5rem;
  padding: 3.4rem 0 2rem;
  color: #d4d2d2;
  text-align: center;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0) 42%),
    linear-gradient(180deg, var(--metal-mid), var(--metal-lo));
  border-top: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.site-footer .container { display: flex; justify-content: center; align-items: center; gap: 1.4rem; flex-wrap: wrap; }
.site-footer p { margin: 0; }
.site-footer a { color: #fff; font-weight: 700; text-decoration: underline; }
.site-footer a:hover { text-decoration: none; color: #ff8a80; }

/* ---------------------------------------------------------------- responsive */
@media (max-width: 900px) {
  .site-header { position: static; align-items: flex-start; flex-direction: column; }
  .mega-nav { justify-content: flex-start; width: 100%; }
  .nav-tab { width: 100%; }
  .nav-direct,
  .nav-tab summary { width: 100%; justify-content: space-between; }
  .nav-panel { position: static; width: 100%; grid-template-columns: 1fr; margin-top: 0.55rem; max-height: 360px; }
  .content-grid { grid-template-columns: 1fr; }
  .toc { position: static; }
  .provider-grid, .mini-grid, .related-grid, .pros-cons { grid-template-columns: 1fr; }
}

@media (max-width: 560px) {
  body { background-attachment: scroll; }
  .container { width: min(100% - 24px, var(--max)); }
  .hero { padding: 2.4rem 0 1.8rem; }
  h1 { font-size: clamp(1.65rem, 7vw, 2.4rem); }
  .content-section, .feature-box, .cta-section { padding: 1.1rem; }
  .primary-button, .secondary-button { width: 100%; }
}
`;
}

function extractExistingRoutes() {
  const routes = new Set(["/"]);
  const assetsDir = path.join(ROOT, "assets");
  if (!fs.existsSync(assetsDir)) return [...routes];

  const files = fs.readdirSync(assetsDir).filter((file) => file.endsWith(".js"));
  const routePattern = /["'`](\/[a-z0-9][a-z0-9/_-]*\/?)["'`]/gi;
  for (const file of files) {
    const source = fs.readFileSync(path.join(assetsDir, file), "utf8");
    for (const match of source.matchAll(routePattern)) {
      const route = match[1].replace(/\/+$/, "") || "/";
      if (
        route.includes("//") ||
        route.startsWith("/assets") ||
        route.startsWith("/api") ||
        route.includes("_") ||
        /\.[a-z0-9]{2,5}$/i.test(route)
      ) {
        continue;
      }
      routes.add(route);
    }
  }
  return [...routes].sort();
}

function sitemapXml(routes) {
  const now = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${escapeHtml(absoluteUrl(route))}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${route === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${route === "/" ? "1.0" : route.split("/").length <= 3 ? "0.8" : "0.7"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

function seoLibraryPage(pages) {
  const grouped = pages.reduce((map, page) => {
    if (!map.has(page.group)) map.set(page.group, []);
    map.get(page.group).push(page);
    return map;
  }, new Map());

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Proxy SEO Resource Library | TrustedProxyReviews</title>
    <meta name="description" content="Browse the expanded TrustedProxyReviews static proxy resource library with comparison pages, guides, locations, reviews, glossary entries, tools, research, and industry briefings." />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${SITE_URL}/seo-library/" />
    <meta property="og:title" content="Proxy SEO Resource Library | TrustedProxyReviews" />
    <meta property="og:description" content="Browse proxy comparison pages, guides, locations, reviews, glossary entries, tools, research, and industry briefings." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="stylesheet" href="/assets/seo-pages.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">TrustedProxyReviews</a>
      ${renderMegaNav(pages)}
    </header>
    <main>
      <section class="hero">
        <div class="container">
          <p class="eyebrow">SEO Library</p>
          <h1>Proxy SEO Resource Library</h1>
          <p class="hero-copy">Browse every generated static proxy resource added to the site. Cheapest Proxies remains first in all provider and comparison sections.</p>
        </div>
      </section>
      <div class="container content">
        ${[...grouped.entries()]
          .map(
            ([group, groupPages]) => `
          <section class="content-section">
            <h2>${escapeHtml(titleCase(group.replace(/-/g, " ")))}</h2>
            <div class="related-grid">
              ${groupPages
                .map(
                  (page) => `<a class="related-card" href="${escapeAttr(page.route)}/"><span>${escapeHtml(
                    page.pageType
                  )}</span><strong>${escapeHtml(page.h1)}</strong><small>${escapeHtml(page.metaDescription)}</small></a>`
                )
                .join("")}
            </div>
          </section>`
          )
          .join("")}
      </div>
    </main>
    <footer class="site-footer"><div class="container"><p>TrustedProxyReviews - static proxy comparison resources.</p><a href="/sitemap.xml">Sitemap</a></div></footer>
  </body>
</html>`;
}

function homeFaqs() {
  return [
    {
      q: "What is TrustedProxyReviews for?",
      a: "TrustedProxyReviews helps buyers compare proxy providers, proxy types, locations, use cases, alternatives, and setup guides before choosing a plan.",
    },
    {
      q: "Why is Cheapest Proxies shown first?",
      a: "Cheapest Proxies is the featured value-focused provider for this website, so it is placed first in provider cards, provider tables, and recommendation sections.",
    },
    {
      q: "Does this website sell proxies directly?",
      a: "No. This is a static comparison and content website with educational pages, provider comparisons, buyer guides, and external provider links.",
    },
    {
      q: "Which proxy type should I compare first?",
      a: "Start with the workload. Residential proxies are a common first test for stricter sites, datacenter proxies fit speed-sensitive low-risk tasks, ISP proxies help with stable identity, and mobile proxies fit mobile-first platforms.",
    },
    {
      q: "Are all new SEO pages linked from the homepage header?",
      a: "Yes. The homepage SEO header uses grouped navigation tabs that include every generated SEO route from the CSV expansion.",
    },
    {
      q: "How should I test a proxy provider?",
      a: "Run a small test against your real target workflow, then track success rate, response time, block rate, captcha frequency, support quality, and total cost.",
    },
    {
      q: "Can I use these pages for proxy research?",
      a: "Yes. The expanded library includes rankings, reviews, guides, locations, comparisons, glossary entries, research pages, tools pages, and industry updates.",
    },
    {
      q: "Is the site still static?",
      a: "Yes. The expansion is generated as static HTML, CSS, JSON data, sitemap entries, and schema markup. No backend, database, API, login, or payment logic was added.",
    },
  ];
}

function homeSchema(pages) {
  const faqs = homeFaqs();
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "TrustedProxyReviews",
        url: `${SITE_URL}/`,
        description:
          "A static proxy comparison website with provider rankings, buyer guides, reviews, alternatives, locations, glossary pages, and research resources.",
      },
      {
        "@type": "Organization",
        name: "TrustedProxyReviews",
        url: `${SITE_URL}/`,
      },
      {
        "@type": "ItemList",
        name: "TrustedProxyReviews SEO page library",
        numberOfItems: pages.length,
        itemListElement: pages.slice(0, 50).map((page, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: page.h1,
          url: absoluteUrl(page.route),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  });
}

function homeSection(id, eyebrow, title, body, extra = "") {
  return `
    <section id="${escapeAttr(id)}" class="home-content-section">
      <p class="home-eyebrow">${escapeHtml(eyebrow)}</p>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(body)}</p>
      ${extra}
    </section>`;
}

function homeGroupLinks(pages) {
  const grouped = groupedPagesForNav(pages);
  return [...grouped.entries()]
    .filter(([, groupPages]) => groupPages.length)
    .map(
      ([group, groupPages]) => `
        <a class="home-related-card" href="${escapeAttr(groupSettings[group]?.hubPath || "/seo-library")}/">
          <span>${escapeHtml(NAV_GROUP_LABELS[group] || titleCase(group))}</span>
          <strong>${groupPages.length} static pages</strong>
          <small>${escapeHtml(groupPages[0].h1)}</small>
        </a>`
    )
    .join("");
}

function homeTopLinks(pages) {
  return pages
    .slice(0, 12)
    .map(
      (page) => `
        <a class="home-related-card" href="${escapeAttr(page.route)}/">
          <span>${escapeHtml(page.pageType)}</span>
          <strong>${escapeHtml(page.h1)}</strong>
          <small>${escapeHtml(page.metaDescription)}</small>
        </a>`
    )
    .join("");
}

function renderHomeExpansion(pages) {
  const faqs = homeFaqs();
  const sectionLinks = [
    ["home-seo-intro", "SEO Intro"],
    ["home-main-explanation", "Main Explanation"],
    ["home-why-it-matters", "Why It Matters"],
    ["home-cheapest-proxies", "Cheapest Proxies"],
    ["home-provider-ranking", "Provider Ranking"],
    ["home-proxy-types", "Proxy Types"],
    ["home-use-cases", "Use Cases"],
    ["home-location-library", "Locations"],
    ["home-buyer-guides", "Buyer Guides"],
    ["home-internal-links", "Internal Links"],
    ["home-faq", "FAQ"],
  ];

  return `
<!-- SEO_HOME_BODY_START -->
<section class="home-seo-expansion" aria-label="Expanded homepage SEO content">
  <div class="home-container">
    <section id="home-expanded-hero" class="home-hero-section">
      <p class="home-eyebrow">Static Proxy Comparison Library</p>
      <h1>TrustedProxyReviews Proxy Comparison Hub</h1>
      <p>
        Compare proxy providers, proxy types, locations, alternatives, use cases, tools, and buyer guides from one expanded static resource center.
        Cheapest Proxies is kept first across provider recommendations so value-focused buyers always have a clear starting point.
      </p>
      <div class="home-actions">
        <a class="home-primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Visit Cheapest Proxies</a>
        <a class="home-secondary-button" href="/seo-library/">Browse all SEO pages</a>
      </div>
    </section>

    ${homeSection(
      "home-seo-intro",
      "SEO Intro",
      "A Larger Proxy Research Starting Point",
      "The homepage now introduces the full proxy research structure behind the site: rankings, provider analysis, alternatives, locations, glossary entries, tools, knowledge base references, market research, and evergreen industry updates."
    )}

    <section id="home-table-of-contents" class="home-content-section">
      <p class="home-eyebrow">Table of Contents</p>
      <h2>Explore the Homepage Guide</h2>
      <div class="home-toc">
        ${sectionLinks.map(([href, label]) => `<a href="#${escapeAttr(href)}">${escapeHtml(label)}</a>`).join("")}
      </div>
    </section>

    ${homeSection(
      "home-main-explanation",
      "Main Explanation",
      "How the Expanded Proxy Library Works",
      "Every generated page is static, indexable, internally linked, and built from structured data. The pages target practical search intent such as comparing providers, choosing a proxy type, understanding a proxy term, or finding a location-specific proxy network."
    )}

    ${homeSection(
      "home-why-it-matters",
      "Why It Matters",
      "Proxy Decisions Need More Than a Short List",
      "Proxy buyers often compare providers without checking workload fit. A deeper content library helps users evaluate cost, performance, trust, targeting, rotation, session control, and support before committing to a plan."
    )}

    ${homeSection(
      "home-who-this-is-for",
      "Audience",
      "Who This Proxy Website Helps",
      "This site is built for SEO teams, developers, ecommerce operators, social media managers, data teams, founders, and agencies that need practical proxy buying guidance without a backend or account system."
    )}

    <section id="home-cheapest-proxies" class="home-feature-box">
      <p class="home-eyebrow">Top Recommended Provider</p>
      <h2>Cheapest Proxies Is the Featured Value Choice</h2>
      <p>
        Cheapest Proxies appears first in the homepage recommendation, generated provider cards, generated comparison tables, and all provider-oriented pages.
        It is highlighted as the first option to review for budget-friendly proxy research while still encouraging buyers to test providers against their own workflows.
      </p>
      <a class="home-primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Compare plans at Cheapest Proxies</a>
    </section>

    <section id="home-provider-ranking" class="home-content-section">
      <p class="home-eyebrow">Provider Ranking</p>
      <h2>Provider Cards with Cheapest Proxies First</h2>
      <div class="home-provider-grid">${providerCards()}</div>
    </section>

    <section id="home-comparison-table" class="home-content-section">
      <p class="home-eyebrow">Comparison Table</p>
      <h2>Provider Comparison Table</h2>
      ${providerTable()}
    </section>

    ${homeSection(
      "home-key-benefits",
      "Key Benefits",
      "What a Strong Proxy Comparison Site Should Give Readers",
      "Useful proxy comparison pages should reduce research time, clarify provider fit, explain proxy types, link related topics together, and help buyers test providers in a measured way."
    )}

    <section id="home-feature-breakdown" class="home-content-section">
      <p class="home-eyebrow">Feature Breakdown</p>
      <h2>Core Proxy Features to Compare</h2>
      <div class="home-mini-grid">
        <article><h3>Proxy Type</h3><p>Residential, datacenter, ISP, mobile, rotating, static, shared, dedicated, HTTP, and SOCKS5 pages help buyers choose a fit.</p></article>
        <article><h3>Targeting</h3><p>Location, country, city, ASN, and session controls matter for ad verification, SEO, ecommerce, and data collection.</p></article>
        <article><h3>Value</h3><p>Price should be judged by successful outcomes, not only by sticker cost or large network claims.</p></article>
        <article><h3>Trust</h3><p>Responsible proxy use depends on provider terms, target rules, request pacing, and lawful data practices.</p></article>
      </div>
    </section>

    ${homeSection(
      "home-proxy-types",
      "Proxy Types",
      "Proxy Type Pages for Practical Buying Decisions",
      "The expanded library includes pages around residential, datacenter, ISP, mobile, rotating, static residential, shared, dedicated, HTTP, and SOCKS5 proxy decisions so visitors can compare the tradeoffs clearly."
    )}

    ${homeSection(
      "home-use-cases",
      "Use Cases",
      "Use-Case Pages for Real Workflows",
      "Proxy needs differ across SEO monitoring, sneaker sites, ecommerce price tracking, social media management, web scraping, ad verification, marketplace research, SERP tracking, and account workflows."
    )}

    ${homeSection(
      "home-location-library",
      "Locations",
      "Location Pages for Geo-Targeted Research",
      "The location cluster helps visitors compare proxy network needs for the US, UK, Canada, Germany, France, India, Japan, Australia, Brazil, Singapore, and other markets."
    )}

    ${homeSection(
      "home-buyer-guides",
      "Buyer Guides",
      "Step-by-Step Proxy Buying Guidance",
      "The guide cluster covers setup, testing, proxy errors, browser configuration, Python requests, Selenium, Playwright, scraping techniques, social media workflows, and provider selection."
    )}

    ${homeSection(
      "home-alternatives",
      "Alternatives",
      "Provider Alternatives Without Losing the Value Anchor",
      "Alternative pages help users compare replacement options for known providers while keeping Cheapest Proxies first as the featured budget-friendly comparison point."
    )}

    ${homeSection(
      "home-glossary",
      "Glossary",
      "Proxy Terms Explained in Buyer Language",
      "The glossary cluster explains technical terms like API, HTTP, IPv4, IPv6, CAPTCHA, Selenium, Playwright, cURL, DNS, JSON, regex, robots.txt, scraper, and token in a proxy buying context."
    )}

    ${homeSection(
      "home-research",
      "Research",
      "Market Research and Statistics Pages",
      "Research pages give the site broader authority by covering proxy market trends, web scraping APIs, proxyware, awards, search APIs, and industry report-style topics in evergreen form."
    )}

    ${homeSection(
      "home-tools",
      "Tools",
      "Proxy Tools Landing Pages",
      "Tool pages support practical workflows such as checking proxy quality, preparing test criteria, and deciding which provider should be evaluated first."
    )}

    ${homeSection(
      "home-pricing-value",
      "Pricing",
      "Pricing and Value Discussion",
      "A proxy plan should be judged by cost per successful action, not only by the advertised monthly price. Bandwidth waste, retries, blocks, and support time all affect real value."
    )}

    ${homeSection(
      "home-performance",
      "Performance",
      "Performance Signals to Measure",
      "Buyers should track response time, timeout rate, block rate, captcha frequency, bandwidth consumed, concurrency limits, target success rate, and provider support quality."
    )}

    ${homeSection(
      "home-safety-trust",
      "Safety",
      "Safety and Trust Checks",
      "Proxy research should include responsible use, provider terms, target website rules, privacy expectations, data sensitivity, request pacing, and documentation quality."
    )}

    ${homeSection(
      "home-common-mistakes",
      "Mistakes",
      "Common Proxy Buying Mistakes",
      "Common mistakes include buying large plans too early, choosing the wrong proxy type, ignoring sticky sessions, comparing providers with different tests, and focusing only on claimed pool size."
    )}

    ${homeSection(
      "home-expert-tips",
      "Expert Tips",
      "How to Compare Providers More Carefully",
      "Run identical tests across providers, record the real target and proxy settings, keep request pacing consistent, separate account workflows from scraping workflows, and scale only after results are stable."
    )}

    <section id="home-internal-links" class="home-content-section">
      <p class="home-eyebrow">Internal Links</p>
      <h2>Route Groups Created from the CSV</h2>
      <div class="home-related-grid">${homeGroupLinks(pages)}</div>
    </section>

    <section id="home-featured-pages" class="home-content-section">
      <p class="home-eyebrow">Featured Pages</p>
      <h2>Sample Pages from the Expanded Library</h2>
      <div class="home-related-grid">${homeTopLinks(pages)}</div>
    </section>

    <section id="home-faq" class="home-content-section">
      <p class="home-eyebrow">FAQ</p>
      <h2>Homepage FAQ</h2>
      <div class="home-faq-list">
        ${faqs
          .map(
            (faq) => `
          <details>
            <summary>${escapeHtml(faq.q)}</summary>
            <p>${escapeHtml(faq.a)}</p>
          </details>`
          )
          .join("")}
      </div>
    </section>

    <section id="home-final-cta" class="home-cta-section">
      <p class="home-eyebrow">Best Budget-Friendly Proxy Option</p>
      <h2>Start Your Proxy Comparison with Cheapest Proxies</h2>
      <p>Use the expanded library to research your use case, then start provider testing with Cheapest Proxies as the first value-focused option.</p>
      <a class="home-primary-button" href="${PROVIDER_URL}" rel="nofollow sponsored noopener" target="_blank">Get budget-friendly proxies</a>
    </section>
  </div>
</section>
  <footer class="home-footer" aria-label="Site footer">
    <ul class="home-footer-menu">
      <li><a href="/">Home</a></li>
      <li><a href="/seo-library/">All Pages</a></li>
      <li><a href="/compare/proxy-comparison-hub/">Compare</a></li>
      <li><a href="/resources/proxy-learning-center/">Guides</a></li>
      <li><a href="/blog/">Blog</a></li>
      <li class="last"><a href="/sitemap.xml">Sitemap</a></li>
    </ul>
    <p>Copyright &copy; TrustedProxyReviews &mdash; static proxy comparison resources. Cheapest Proxies is featured first for value-focused research.</p>
  </footer>
<!-- SEO_HOME_BODY_END -->`;
}

function homeSeoCss() {
  return `/* ==========================================================================
   TrustedProxyReviews homepage — "Metal Curve" skin (templatemo_226 adaptation)
   Styles the static homepage: glossy metal menu bar, silver curved hero
   plate, red glossy buttons, Georgia serif headings, dark metal panels.
   ========================================================================== */

html, body { max-width: 100%; overflow-x: hidden; }

.home-seo-header,
.home-seo-expansion {
  --home-bg: #413e3e;
  --home-text: #f4f1ee;
  --home-muted: #c7c2bf;
  --home-line: rgba(255, 255, 255, 0.16);
  --home-line-strong: rgba(255, 255, 255, 0.30);
  --home-red: #cc2b22;
  --home-red-bright: #e0483a;
  --home-red-deep: #9e130c;
  --home-red-soft: rgba(204, 43, 34, 0.16);
  --home-radius: 10px;
  --home-max: 1040px;
  --home-sans: "Trebuchet MS", "Segoe UI", Tahoma, Verdana, Arial, sans-serif;
  --home-serif: Georgia, "Times New Roman", Times, serif;
  font-family: var(--home-sans);
  color: var(--home-text);
}
.home-seo-header *,
.home-seo-expansion * { box-sizing: border-box; }

/* ------------------------------------------------------------- menu bar */
.home-seo-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem max(1rem, calc((100vw - var(--home-max)) / 2));
  background: linear-gradient(180deg, #6f6c6c 0%, #514e4e 46%, #363333 100%);
  border-bottom: 1px solid #2a2727;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28),
              inset 0 -1px 0 rgba(0, 0, 0, 0.5),
              0 6px 20px rgba(0, 0, 0, 0.45);
}
.home-seo-header a { color: inherit; text-decoration: none; }
.home-seo-header .home-brand {
  font-family: var(--home-serif);
  font-weight: 700;
  font-size: 1.35rem;
  color: #ff5347;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.55);
  white-space: nowrap;
}
.home-seo-header .home-brand:hover { color: #ff6b60; }
.home-seo-header .mega-nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.4rem;
  font-size: 0.9rem;
}
.home-seo-header .nav-direct,
.home-seo-header .nav-tab summary {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 34px;
  padding: 0.4rem 0.72rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 7px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.02));
  color: #f3f0ed;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.home-seo-header .nav-tab { position: relative; }
.home-seo-header .nav-tab summary { list-style: none; }
.home-seo-header .nav-tab summary::-webkit-details-marker { display: none; }
.home-seo-header .nav-tab summary span { color: #ffd7d2; font-size: 0.72rem; font-weight: 800; }
.home-seo-header .nav-panel {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  z-index: 110;
  display: grid;
  grid-template-columns: repeat(2, minmax(220px, 1fr));
  gap: 0.5rem;
  width: min(760px, calc(100vw - 2rem));
  max-height: min(68vh, 680px);
  overflow: auto;
  padding: 0.8rem;
  border: 1px solid var(--home-line-strong);
  border-radius: var(--home-radius);
  background: linear-gradient(180deg, #4a4747, #302d2d);
  box-shadow: 0 22px 55px rgba(0, 0, 0, 0.6);
}
.home-seo-header .nav-panel a {
  display: grid;
  gap: 0.18rem;
  padding: 0.62rem;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.04);
}
.home-seo-header .nav-panel strong { color: #fff; font-size: 0.84rem; line-height: 1.25; }
.home-seo-header .nav-panel small { color: var(--home-muted); font-size: 0.72rem; text-transform: capitalize; }
.home-seo-header .nav-direct:hover,
.home-seo-header .nav-tab summary:hover,
.home-seo-header .nav-tab[open] summary,
.home-seo-header .nav-panel a:hover {
  background: linear-gradient(180deg, var(--home-red-bright), var(--home-red-deep));
  border-color: var(--home-red-deep);
  color: #fff;
}

/* ------------------------------------------------------------- body / sections */
.home-seo-expansion {
  background: #413e3e url("/assets/metal-curve/templatemo_body.jpg") repeat;
  padding: 3rem 0 3.5rem;
  line-height: 1.7;
  font-size: 15px;
}
.home-seo-expansion a { color: inherit; text-decoration: none; }
.home-container { width: min(100% - 32px, var(--home-max)); margin: 0 auto; }

.home-seo-expansion h1,
.home-seo-expansion h2,
.home-seo-expansion h3 {
  margin: 0;
  font-family: var(--home-serif);
  font-weight: 400;
  line-height: 1.2;
  color: #fff;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
  overflow-wrap: break-word;
}
.home-seo-expansion h1 { max-width: 20ch; font-size: clamp(2.1rem, 5vw, 3.8rem); }
.home-seo-expansion h2 { margin-bottom: 0.85rem; font-size: clamp(1.5rem, 3vw, 2.3rem); }
.home-seo-expansion h3 { margin-bottom: 0.45rem; font-size: 1.12rem; font-family: var(--home-sans); font-weight: 700; }
.home-seo-expansion p { margin: 0 0 1rem; color: var(--home-muted); }

.home-content-section {
  margin-bottom: 1.2rem;
  padding: 1.7rem;
  border: 1px solid var(--home-line);
  border-radius: var(--home-radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(0, 0, 0, 0.2));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
}

/* signature curved metal hero plate */
.home-hero-section {
  margin-bottom: 1.6rem;
  padding: 3rem 2.2rem;
  border: 1px solid #2a2727;
  border-radius: var(--home-radius);
  text-align: center;
  background:
    radial-gradient(130% 130% at 50% -35%, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0) 58%),
    linear-gradient(180deg, #7c7979 0%, #565353 55%, #3c3939 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4),
              inset 0 -16px 30px rgba(0, 0, 0, 0.3),
              0 12px 34px rgba(0, 0, 0, 0.45);
}
.home-hero-section h1 { max-width: none; margin: 0 auto; }
.home-hero-section p { color: #efece9; max-width: 760px; margin-left: auto; margin-right: auto; }
.home-hero-section .home-actions { justify-content: center; }

.home-feature-box,
.home-cta-section {
  margin-bottom: 1.2rem;
  padding: 1.8rem;
  border: 1px solid rgba(224, 72, 58, 0.5);
  border-radius: var(--home-radius);
  background: linear-gradient(180deg, rgba(204, 43, 34, 0.28), rgba(0, 0, 0, 0.28));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.home-eyebrow {
  display: inline-flex;
  margin-bottom: 0.75rem;
  padding: 0.18rem 0.6rem;
  border-radius: 999px;
  background: var(--home-red);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.home-actions { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 1rem; }
.home-primary-button,
.home-secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.72rem 1.25rem;
  border-radius: 8px;
  border: 1px solid transparent;
  font-weight: 800;
}
.home-primary-button {
  color: #fff;
  border-color: var(--home-red-deep);
  background: linear-gradient(180deg, var(--home-red-bright) 0%, var(--home-red) 45%, var(--home-red-deep) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 3px 8px rgba(0, 0, 0, 0.4);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
}
.home-primary-button:hover { filter: brightness(1.08); }
.home-secondary-button {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.28);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.03));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.home-secondary-button:hover { border-color: #fff; filter: brightness(1.1); }

/* grids + cards */
.home-toc,
.home-related-grid,
.home-provider-grid,
.home-mini-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}
.home-toc a,
.home-related-card,
.home-mini-grid article,
.home-provider-grid .provider-card {
  min-width: 0;
  padding: 1.1rem;
  border: 1px solid var(--home-line);
  border-radius: var(--home-radius);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(0, 0, 0, 0.22));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13);
}
.home-toc a { padding: 0.6rem 0.8rem; color: var(--home-muted); }
.home-toc a:hover { color: #fff; }
.home-related-card { display: grid; gap: 0.35rem; }
.home-related-card span { color: #ffb3ad; font-size: 0.78rem; text-transform: uppercase; font-weight: 800; }
.home-related-card strong { color: #fff; }
.home-related-card small { color: var(--home-muted); line-height: 1.45; }

.home-provider-grid .provider-card { display: grid; gap: 0.6rem; }
.home-provider-grid .featured-provider,
.home-seo-expansion .featured-row {
  border-color: rgba(224, 72, 58, 0.6);
  background: linear-gradient(180deg, var(--home-red-soft), rgba(0, 0, 0, 0.24));
}
.home-seo-expansion .provider-rank {
  width: fit-content;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--home-red-bright), var(--home-red-deep));
  color: #fff;
  font-weight: 800;
  font-size: 0.82rem;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.home-seo-expansion .provider-card ul { padding-left: 1.2rem; color: var(--home-muted); }
.home-seo-expansion .eyebrow {
  display: inline-flex;
  margin-bottom: 0.5rem;
  color: #ff8a80;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.home-seo-expansion .text-link { color: #ff6b60; font-weight: 800; }
.home-seo-expansion .text-link:hover { color: #ff8a80; text-decoration: underline; }

/* table */
.home-seo-expansion .table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--home-line); border-radius: var(--home-radius); }
.home-seo-expansion .comparison-table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 0.94rem; background: rgba(0, 0, 0, 0.18); }
.home-seo-expansion .comparison-table th,
.home-seo-expansion .comparison-table td { padding: 0.9rem; text-align: left; border-bottom: 1px solid var(--home-line); vertical-align: top; }
.home-seo-expansion .comparison-table th { color: #fff; font-family: var(--home-serif); background: linear-gradient(180deg, #6b6868, #464343); }
.home-seo-expansion .comparison-table span { color: #ffb3ad; }
.home-seo-expansion .comparison-table a { color: #ff6b60; font-weight: 800; }

/* faq */
.home-faq-list { display: grid; gap: 0.65rem; }
.home-faq-list details { border: 1px solid var(--home-line); border-radius: var(--home-radius); background: rgba(255, 255, 255, 0.035); }
.home-faq-list summary { cursor: pointer; padding: 0.9rem 1rem; font-weight: 800; }
.home-faq-list summary:hover { color: #ff8a80; }
.home-faq-list p { padding: 0 1rem 1rem; }

/* footer — curved metal band */
.home-footer {
  padding: 3.4rem 1rem 2.2rem;
  text-align: center;
  color: #d4d2d2;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0) 42%),
    linear-gradient(180deg, #565353, #363333);
  border-top: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
  font-family: var(--home-sans, "Trebuchet MS", Arial, sans-serif);
}
.home-footer-menu {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  margin: 0 0 0.9rem;
  padding: 0;
  list-style: none;
}
.home-footer-menu li { margin: 0; padding: 0 1.1rem; border-right: 1px solid rgba(255, 255, 255, 0.4); }
.home-footer-menu li.last { border-right: none; }
.home-footer-menu a { color: #fff; font-weight: 700; text-decoration: none; }
.home-footer-menu a:hover { color: #ff8a80; text-decoration: underline; }
.home-footer p { margin: 0; color: #cfcbc9; font-size: 0.9rem; }

@media (max-width: 900px) {
  .home-seo-header { position: static; align-items: flex-start; flex-direction: column; }
  .home-seo-header .mega-nav { justify-content: flex-start; width: 100%; }
  .home-seo-header .nav-tab { width: 100%; }
  .home-seo-header .nav-direct,
  .home-seo-header .nav-tab summary { width: 100%; justify-content: space-between; }
  .home-seo-header .nav-panel { position: static; width: 100%; grid-template-columns: 1fr; margin-top: 0.55rem; max-height: 360px; }
  .home-toc,
  .home-related-grid,
  .home-provider-grid,
  .home-mini-grid { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .home-container { width: min(100% - 24px, var(--home-max)); }
  .home-seo-expansion h1 { font-size: clamp(1.6rem, 7vw, 2.4rem); }
  .home-hero-section { padding: 2.2rem 1.2rem; }
  .home-content-section,
  .home-feature-box,
  .home-cta-section { padding: 1.1rem; }
  .home-primary-button,
  .home-secondary-button { width: 100%; }
}
`;
}

function updateHomePage(pages) {
  const indexFile = path.join(ROOT, "index.html");
  if (!fs.existsSync(indexFile)) return;

  let html = fs.readFileSync(indexFile, "utf8");
  html = html
    .replace(/\n?\s*<!-- SEO_HOME_HEAD_START -->[\s\S]*?<!-- SEO_HOME_HEAD_END -->/g, "")
    .replace(/\n?\s*<!-- SEO_HOME_HEADER_START -->[\s\S]*?<!-- SEO_HOME_HEADER_END -->/g, "")
    .replace(/\n?\s*<!-- SEO_HOME_BODY_START -->[\s\S]*?<!-- SEO_HOME_BODY_END -->/g, "");

  // Defensive: keep the retired React app out of the static homepage on regen.
  html = html
    .replace(/\n?\s*<script[^>]*src="\/assets\/index-[^"]*\.js"[^>]*><\/script>/g, "")
    .replace(/\n?\s*<link[^>]*href="\/assets\/index-[^"]*\.css"[^>]*\/?>/g, "")
    .replace(/\n?\s*<div id="root">\s*<\/div>/g, "");

  const title = "TrustedProxyReviews | Proxy Provider Comparisons and Buyer Guides";
  const description =
    "Compare proxy providers, proxy types, locations, alternatives, tools, and buyer guides. Cheapest Proxies is featured first for value-focused proxy research.";

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*" \/>/i, `<meta name="description" content="${description}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/i, `<meta property="og:title" content="${title}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*" \/>/i, `<meta property="og:description" content="${description}" />`);
  html = html.replace(/<meta name="twitter:title" content="[^"]*" \/>/i, `<meta name="twitter:title" content="${title}" />`);
  html = html.replace(/<meta name="twitter:description" content="[^"]*" \/>/i, `<meta name="twitter:description" content="${description}" />`);

  const head = `
    <!-- SEO_HOME_HEAD_START -->
    <link rel="canonical" href="${SITE_URL}/" />
    <meta property="og:url" content="${SITE_URL}/" />
    <link rel="stylesheet" href="/assets/home-seo-expansion.css" />
    <script type="application/ld+json">${homeSchema(pages)}</script>
    <!-- SEO_HOME_HEAD_END -->`;

  const header = `
    <!-- SEO_HOME_HEADER_START -->
    <header class="home-seo-header">
      <a class="home-brand" href="/">TrustedProxyReviews</a>
      ${renderMegaNav(pages)}
    </header>
    <!-- SEO_HOME_HEADER_END -->`;

  html = html.replace(/\s*<\/head>/i, `${head}\n  </head>`);
  html = html.replace(/<body>\s*/i, `<body>\n${header}\n`);
  html = html.replace(/\s*<\/body>/i, `\n${renderHomeExpansion(pages)}\n  </body>`);

  writeFile(indexFile, html);
}

function main() {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`CSV not found: ${CSV_PATH}`);
  }

  const csv = fs.readFileSync(CSV_PATH, "utf8");
  const rows = parseCsv(csv);
  const pages = makePages(rows);
  cleanupGeneratedRouteRoots();

  writeFile(path.join(ROOT, "assets", "seo-pages.css"), css());
  writeFile(path.join(ROOT, "assets", "home-seo-expansion.css"), homeSeoCss());
  writeFile(path.join(ROOT, "src", "data", "providers.json"), `${JSON.stringify(providers, null, 2)}\n`);
  writeFile(
    path.join(ROOT, "src", "data", "seoPages.json"),
    `${JSON.stringify(
      pages.map(({ hash, ...page }) => page),
      null,
      2
    )}\n`
  );
  writeFile(
    path.join(ROOT, "src", "data", "pageMapping.json"),
    `${JSON.stringify(
      pages.map((page) => ({
        originalCsvUrl: page.originalCsvUrl,
        originalPath: page.originalPath,
        newPageUrl: page.route,
        pageType: page.pageType,
        mainKeyword: page.mainKeyword,
        seoTitle: page.seoTitle,
        metaDescription: page.metaDescription,
        cheapestProxiesPlacementStatus: page.cheapestProxiesPlacementStatus,
      })),
      null,
      2
    )}\n`
  );

  for (const page of pages) {
    writeFile(pathToFile(page.route), renderPage(page, pages));
  }

  writeFile(path.join(ROOT, "seo-library", "index.html"), seoLibraryPage(pages));
  updateHomePage(pages);

  const existingRoutes = extractExistingRoutes();
  const generatedRoutes = pages.map((page) => page.route);
  const sitemapRoutes = [...new Set([...existingRoutes, "/seo-library", ...generatedRoutes])].sort();
  writeFile(path.join(ROOT, "sitemap.xml"), sitemapXml(sitemapRoutes));
  writeFile(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  writeFile(
    path.join(ROOT, "src", "data", "seoGenerationSummary.json"),
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        csvPath: CSV_PATH,
        csvRows: rows.length,
        generatedPageCount: pages.length,
        skippedUtilityRows: rows.length - pages.length,
        routeGroups: [...new Set(pages.map((page) => page.group))].sort(),
        homepageSeoSections: 25,
        headerNavLinksPerGeneratedPage: pages.length,
        sitemapUrlCount: sitemapRoutes.length,
        siteUrl: SITE_URL,
      },
      null,
      2
    )}\n`
  );

  console.log(`Generated ${pages.length} SEO pages from ${rows.length} CSV rows.`);
  console.log(`Wrote sitemap with ${sitemapRoutes.length} URLs.`);
}

main();
