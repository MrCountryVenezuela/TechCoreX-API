// src/vercel.ts
import { handle } from "@hono/node-server/vercel";

// src/createApp.ts
import { Hono as Hono2 } from "hono";
import { cors } from "hono/cors";

// src/config/brands.ts
var RAW_BRANDS = [
  {
    slug: "alcatel",
    name: "Alcatel",
    accentHex: "#0EA5E9",
    cameraStyle: 0,
    countryOrigin: "FR",
    defaultCount: 414,
    gsmarenaPath: "alcatel-phones-5.php",
    gsmarenaMakerName: "alcatel",
    stripPrefixPattern: /^alcatel\s+/i
  },
  {
    slug: "apple",
    name: "Apple",
    accentHex: "#94A3B8",
    cameraStyle: 0,
    countryOrigin: "US",
    defaultCount: 154,
    gsmarenaPath: "apple-phones-48.php",
    gsmarenaMakerName: "apple",
    stripPrefixPattern: /^apple\s+/i
  },
  {
    slug: "asus",
    name: "ASUS",
    accentHex: "#3B82F6",
    cameraStyle: 3,
    countryOrigin: "TW",
    defaultCount: 208,
    gsmarenaPath: "asus-phones-46.php",
    gsmarenaMakerName: "asus",
    stripPrefixPattern: /^asus\s+/i
  },
  {
    slug: "blackview",
    name: "Blackview",
    accentHex: "#64748B",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 141,
    gsmarenaPath: "blackview-phones-116.php",
    gsmarenaMakerName: "blackview",
    stripPrefixPattern: /^blackview\s+/i
  },
  {
    slug: "blu",
    name: "BLU",
    accentHex: "#2563EB",
    cameraStyle: 0,
    countryOrigin: "US",
    defaultCount: 369,
    gsmarenaPath: "blu-phones-67.php",
    gsmarenaMakerName: "blu",
    stripPrefixPattern: /^blu\s+/i
  },
  {
    slug: "doogee",
    name: "Doogee",
    accentHex: "#F59E0B",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 162,
    gsmarenaPath: "doogee-phones-129.php",
    gsmarenaMakerName: "doogee",
    stripPrefixPattern: /^doogee\s+/i
  },
  {
    slug: "fairphone",
    name: "Fairphone",
    accentHex: "#22C55E",
    cameraStyle: 0,
    countryOrigin: "NL",
    defaultCount: 6,
    gsmarenaPath: "fairphone-phones-127.php",
    gsmarenaMakerName: "fairphone",
    stripPrefixPattern: /^fairphone\s+(?=\d)/i
  },
  {
    slug: "google",
    name: "Google",
    accentHex: "#38BDF8",
    cameraStyle: 2,
    countryOrigin: "US",
    defaultCount: 46,
    gsmarenaPath: "google-phones-107.php",
    gsmarenaMakerName: "google",
    stripPrefixPattern: /^google\s+/i
  },
  {
    slug: "honor",
    name: "Honor",
    accentHex: "#38BDF8",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 365,
    gsmarenaPath: "honor-phones-121.php",
    gsmarenaMakerName: "honor",
    stripPrefixPattern: /^honor\s+/i
  },
  {
    slug: "htc",
    name: "HTC",
    accentHex: "#14B8A6",
    cameraStyle: 3,
    countryOrigin: "TW",
    defaultCount: 297,
    gsmarenaPath: "htc-phones-45.php",
    gsmarenaMakerName: "htc",
    stripPrefixPattern: /^htc\s+/i
  },
  {
    slug: "huawei",
    name: "Huawei",
    accentHex: "#EF4444",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 560,
    gsmarenaPath: "huawei-phones-58.php",
    gsmarenaMakerName: "huawei",
    stripPrefixPattern: /^huawei\s+/i
  },
  {
    slug: "infinix",
    name: "Infinix",
    accentHex: "#84CC16",
    cameraStyle: 0,
    countryOrigin: "HK",
    defaultCount: 176,
    gsmarenaPath: "infinix-phones-119.php",
    gsmarenaMakerName: "infinix",
    stripPrefixPattern: /^infinix\s+/i
  },
  {
    slug: "iqoo",
    name: "iQOO",
    accentHex: "#F59E0B",
    cameraStyle: 0,
    countryOrigin: "CN",
    defaultCount: 120,
    parentBrandSlug: "vivo",
    gsmarenaPath: "vivo-phones-98.php",
    gsmarenaMakerName: "vivo",
    includePattern: /\biqoo\b/i,
    stripPrefixPattern: /^vivo\s+/i
  },
  {
    slug: "itel",
    name: "itel",
    accentHex: "#F43F5E",
    cameraStyle: 0,
    countryOrigin: "HK",
    defaultCount: 77,
    gsmarenaPath: "itel-phones-131.php",
    gsmarenaMakerName: "itel",
    stripPrefixPattern: /^itel\s+/i
  },
  {
    slug: "lava",
    name: "Lava",
    accentHex: "#F97316",
    cameraStyle: 1,
    countryOrigin: "IN",
    defaultCount: 187,
    gsmarenaPath: "lava-phones-94.php",
    gsmarenaMakerName: "lava",
    stripPrefixPattern: /^lava\s+/i
  },
  {
    slug: "lenovo",
    name: "Lenovo",
    accentHex: "#EF4444",
    cameraStyle: 0,
    countryOrigin: "CN",
    defaultCount: 268,
    gsmarenaPath: "lenovo-phones-73.php",
    gsmarenaMakerName: "lenovo",
    stripPrefixPattern: /^lenovo\s+/i
  },
  {
    slug: "lg",
    name: "LG",
    accentHex: "#EC4899",
    cameraStyle: 3,
    countryOrigin: "KR",
    defaultCount: 667,
    gsmarenaPath: "lg-phones-20.php",
    gsmarenaMakerName: "lg",
    stripPrefixPattern: /^lg\s+/i
  },
  {
    slug: "meizu",
    name: "Meizu",
    accentHex: "#06B6D4",
    cameraStyle: 3,
    countryOrigin: "CN",
    defaultCount: 87,
    gsmarenaPath: "meizu-phones-74.php",
    gsmarenaMakerName: "meizu",
    stripPrefixPattern: /^meizu\s+/i
  },
  {
    slug: "micromax",
    name: "Micromax",
    accentHex: "#6366F1",
    cameraStyle: 0,
    countryOrigin: "IN",
    defaultCount: 289,
    gsmarenaPath: "micromax-phones-66.php",
    gsmarenaMakerName: "micromax",
    stripPrefixPattern: /^micromax\s+/i
  },
  {
    slug: "motorola",
    name: "Motorola",
    accentHex: "#6366F1",
    cameraStyle: 0,
    countryOrigin: "US",
    defaultCount: 713,
    gsmarenaPath: "motorola-phones-4.php",
    gsmarenaMakerName: "motorola",
    stripPrefixPattern: /^motorola\s+/i
  },
  {
    slug: "nokia",
    name: "Nokia",
    accentHex: "#2563EB",
    cameraStyle: 0,
    countryOrigin: "FI",
    defaultCount: 599,
    gsmarenaPath: "nokia-phones-1.php",
    gsmarenaMakerName: "nokia",
    stripPrefixPattern: /^nokia\s+/i
  },
  {
    slug: "nothing",
    name: "Nothing",
    accentHex: "#CBD5E1",
    cameraStyle: 2,
    countryOrigin: "GB",
    defaultCount: 17,
    gsmarenaPath: "nothing-phones-128.php",
    gsmarenaMakerName: "nothing",
    stripPrefixPattern: /^nothing\s+/i
  },
  {
    slug: "nubia",
    name: "nubia",
    accentHex: "#EF4444",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 110,
    parentBrandSlug: "zte",
    gsmarenaPath: "zte-phones-62.php",
    gsmarenaMakerName: "zte",
    includePattern: /\bnubia\b/i,
    excludePattern: /\bred\s*magic\b/i,
    stripPrefixPattern: /^zte\s+/i
  },
  {
    slug: "oneplus",
    name: "OnePlus",
    accentHex: "#EF4444",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 120,
    gsmarenaPath: "oneplus-phones-95.php",
    gsmarenaMakerName: "oneplus",
    stripPrefixPattern: /^oneplus\s+/i
  },
  {
    slug: "oppo",
    name: "OPPO",
    accentHex: "#10B981",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 440,
    gsmarenaPath: "oppo-phones-82.php",
    gsmarenaMakerName: "oppo",
    stripPrefixPattern: /^oppo\s+/i
  },
  {
    slug: "poco",
    name: "POCO",
    accentHex: "#FACC15",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 100,
    parentBrandSlug: "xiaomi",
    gsmarenaPath: "xiaomi-phones-80.php",
    gsmarenaMakerName: "xiaomi",
    includePattern: /\b(poco|pocophone)\b/i,
    stripPrefixPattern: /^xiaomi\s+/i
  },
  {
    slug: "realme",
    name: "Realme",
    accentHex: "#F59E0B",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 301,
    gsmarenaPath: "realme-phones-118.php",
    gsmarenaMakerName: "realme",
    stripPrefixPattern: /^realme\s+/i
  },
  {
    slug: "redmagic",
    name: "RedMagic",
    accentHex: "#DC2626",
    cameraStyle: 3,
    countryOrigin: "CN",
    defaultCount: 45,
    parentBrandSlug: "zte",
    gsmarenaPath: "zte-phones-62.php",
    gsmarenaMakerName: "zte",
    includePattern: /\bred\s*magic\b/i,
    stripPrefixPattern: /^zte\s+(nubia\s+)?/i
  },
  {
    slug: "redmi",
    name: "Redmi",
    accentHex: "#F97316",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 220,
    parentBrandSlug: "xiaomi",
    gsmarenaPath: "xiaomi-phones-80.php",
    gsmarenaMakerName: "xiaomi",
    includePattern: /\bredmi\b/i,
    stripPrefixPattern: /^xiaomi\s+/i
  },
  {
    slug: "samsung",
    name: "Samsung",
    accentHex: "#3B82F6",
    cameraStyle: 3,
    countryOrigin: "KR",
    defaultCount: 1473,
    gsmarenaPath: "samsung-phones-9.php",
    gsmarenaMakerName: "samsung",
    stripPrefixPattern: /^samsung\s+/i
  },
  {
    slug: "sharp",
    name: "Sharp",
    accentHex: "#EF4444",
    cameraStyle: 1,
    countryOrigin: "JP",
    defaultCount: 84,
    gsmarenaPath: "sharp-phones-23.php",
    gsmarenaMakerName: "sharp",
    stripPrefixPattern: /^sharp\s+/i
  },
  {
    slug: "sony",
    name: "Sony",
    accentHex: "#818CF8",
    cameraStyle: 3,
    countryOrigin: "JP",
    defaultCount: 164,
    gsmarenaPath: "sony-phones-7.php",
    gsmarenaMakerName: "sony",
    stripPrefixPattern: /^sony\s+/i
  },
  {
    slug: "tcl",
    name: "TCL",
    accentHex: "#0EA5E9",
    cameraStyle: 0,
    countryOrigin: "CN",
    defaultCount: 107,
    gsmarenaPath: "tcl-phones-123.php",
    gsmarenaMakerName: "tcl",
    stripPrefixPattern: /^tcl\s+/i
  },
  {
    slug: "tecno",
    name: "Tecno",
    accentHex: "#3B82F6",
    cameraStyle: 1,
    countryOrigin: "HK",
    defaultCount: 198,
    gsmarenaPath: "tecno-phones-120.php",
    gsmarenaMakerName: "tecno",
    stripPrefixPattern: /^tecno\s+/i
  },
  {
    slug: "ulefone",
    name: "Ulefone",
    accentHex: "#F59E0B",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 155,
    gsmarenaPath: "ulefone-phones-124.php",
    gsmarenaMakerName: "ulefone",
    stripPrefixPattern: /^ulefone\s+/i
  },
  {
    slug: "vivo",
    name: "vivo",
    accentHex: "#3B82F6",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 520,
    gsmarenaPath: "vivo-phones-98.php",
    gsmarenaMakerName: "vivo",
    excludePattern: /\biqoo\b/i,
    stripPrefixPattern: /^vivo\s+/i
  },
  {
    slug: "xiaomi",
    name: "Xiaomi",
    accentHex: "#F97316",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 245,
    gsmarenaPath: "xiaomi-phones-80.php",
    gsmarenaMakerName: "xiaomi",
    excludePattern: /\b(redmi|poco|pocophone|black\s*shark)\b/i,
    stripPrefixPattern: /^xiaomi\s+/i
  },
  {
    slug: "zte",
    name: "ZTE",
    accentHex: "#0EA5E9",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 295,
    gsmarenaPath: "zte-phones-62.php",
    gsmarenaMakerName: "zte",
    excludePattern: /\b(nubia|red\s*magic)\b/i,
    stripPrefixPattern: /^zte\s+/i
  }
];
var BRANDS = [...RAW_BRANDS].sort(
  (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), "en")
);
var BRAND_BY_SLUG = new Map(
  BRANDS.map((b) => [b.slug, b])
);
var SUB_BRANDS = BRANDS.filter((b) => Boolean(b.parentBrandSlug));
var PARENT_AND_STANDALONE_BRANDS = BRANDS.filter((b) => !b.parentBrandSlug);
function getBrandBySlug(slug) {
  return BRAND_BY_SLUG.get(slug.trim().toLowerCase());
}
function matchesBrandRule(brand, rawName) {
  if (brand.includePattern && !brand.includePattern.test(rawName)) {
    return false;
  }
  if (brand.excludePattern && brand.excludePattern.test(rawName)) {
    return false;
  }
  return true;
}
function resolveSupportedBrand(rawName, hintBrandSlug) {
  const cleaned = rawName.trim();
  if (!cleaned) return null;
  if (/\b(black\s*shark|hmd)\b/i.test(cleaned)) return null;
  const orderedSubBrands = [...SUB_BRANDS].sort((a, b) => {
    if (a.slug === "redmagic") return -1;
    if (b.slug === "redmagic") return 1;
    return 0;
  });
  for (const sub of orderedSubBrands) {
    if (matchesBrandRule(sub, cleaned)) {
      return sub;
    }
  }
  if (hintBrandSlug) {
    const hinted = getBrandBySlug(hintBrandSlug);
    if (hinted && matchesBrandRule(hinted, cleaned)) {
      return hinted;
    }
    return null;
  }
  const lower = cleaned.toLowerCase();
  for (const brand of PARENT_AND_STANDALONE_BRANDS) {
    const nameLower = brand.name.toLowerCase();
    if (lower === nameLower || lower.startsWith(`${nameLower} `) || lower.startsWith(`${brand.slug} `) || lower.startsWith(`${brand.slug}-`)) {
      if (matchesBrandRule(brand, cleaned)) {
        return brand;
      }
    }
  }
  if (/\bgoogle\s+pixel\b/i.test(cleaned) || /^pixel\s+\d/i.test(cleaned)) {
    return getBrandBySlug("google") ?? null;
  }
  if (/^iphone\s+/i.test(cleaned)) {
    return getBrandBySlug("apple") ?? null;
  }
  if (/^galaxy\s+/i.test(cleaned)) {
    return getBrandBySlug("samsung") ?? null;
  }
  if (/^xperia\s+/i.test(cleaned)) {
    return getBrandBySlug("sony") ?? null;
  }
  return null;
}
function resolveBrandOrDynamic(rawName, hintBrandSlug) {
  const supported = resolveSupportedBrand(rawName, hintBrandSlug);
  if (supported) return supported;
  const cleaned = rawName.trim();
  if (!cleaned) return null;
  if (/\b(black\s*shark|hmd)\b/i.test(cleaned)) return null;
  const firstToken = cleaned.split(/\s+/)[0]?.trim() ?? "";
  if (!firstToken || firstToken.length < 2) return null;
  const slug = firstToken.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug || slug === "black-shark" || slug === "hmd") return null;
  const escaped = firstToken.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return {
    slug,
    name: firstToken,
    accentHex: "#38BDF8",
    cameraStyle: 1,
    countryOrigin: "",
    defaultCount: 1,
    gsmarenaPath: "",
    gsmarenaMakerName: slug,
    stripPrefixPattern: new RegExp(`^${escaped}\\s+`, "i")
  };
}
function normalizeModelName(rawName, brand) {
  let result = rawName.trim().replace(/\s+/g, " ");
  if (brand.stripPrefixPattern) {
    const stripped = result.replace(brand.stripPrefixPattern, "").trim();
    if (stripped.length >= 2) {
      result = stripped;
    }
  }
  return result;
}
function toBrandDto(brand, deviceCount) {
  return {
    slug: brand.slug,
    name: brand.name,
    device_count: deviceCount ?? brand.defaultCount,
    accent_hex: brand.accentHex,
    camera_style: brand.cameraStyle,
    country_origin: brand.countryOrigin
  };
}

// src/pages/privacyPolicy.ts
var LAST_UPDATED_ES = "29 de diciembre de 2026";
var LAST_UPDATED_EN = "December 29, 2026";
function renderPrivacyPolicyHtml() {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Pol\xEDtica de Privacidad / Privacy Policy \u2014 TechCore X</title>
  <meta name="description" content="Pol\xEDtica de Privacidad oficial de TechCore X (Android) en Espa\xF1ol e Ingl\xE9s." />
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f4f7fb;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #475569;
      --accent: #0284c7;
      --accent-soft: #e0f2fe;
      --border: #e2e8f0;
      --badge-bg: #dcfce7;
      --badge-text: #166534;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #070d1a;
        --card: #0f172a;
        --text: #f1f5f9;
        --muted: #94a3b8;
        --accent: #38bdf8;
        --accent-soft: rgba(56, 189, 248, 0.14);
        --border: #1e293b;
        --badge-bg: rgba(34, 197, 94, 0.16);
        --badge-text: #86efac;
      }
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      padding: 24px 16px 56px;
    }
    .container {
      max-width: 820px;
      margin: 0 auto;
    }
    header {
      text-align: center;
      padding: 28px 20px 24px;
      margin-bottom: 24px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 24px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 1.5rem;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: linear-gradient(135deg, #38bdf8, #6366f1);
      display: inline-block;
    }
    .subtitle {
      margin: 8px 0 18px;
      color: var(--muted);
      font-size: 0.95rem;
    }
    .lang-nav {
      display: inline-flex;
      gap: 8px;
      padding: 4px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 999px;
    }
    .lang-nav a {
      text-decoration: none;
      color: var(--muted);
      font-weight: 600;
      font-size: 0.88rem;
      padding: 7px 16px;
      border-radius: 999px;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .lang-nav a:hover,
    .lang-nav a.active {
      background: var(--accent-soft);
      color: var(--accent);
    }
    section.card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 28px 26px;
      margin-bottom: 24px;
    }
    .section-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    h1, h2 {
      margin: 0;
      letter-spacing: -0.015em;
    }
    h2 { font-size: 1.35rem; }
    h3 {
      margin: 22px 0 8px;
      font-size: 1.03rem;
      color: var(--accent);
    }
    p { margin: 0 0 12px; }
    ul {
      margin: 0 0 12px;
      padding-left: 20px;
    }
    li { margin-bottom: 6px; }
    .pill {
      display: inline-block;
      background: var(--badge-bg);
      color: var(--badge-text);
      font-weight: 600;
      font-size: 0.78rem;
      padding: 4px 12px;
      border-radius: 999px;
    }
    .updated {
      color: var(--muted);
      font-size: 0.86rem;
      margin-bottom: 16px;
    }
    .highlight {
      background: var(--accent-soft);
      border-left: 3px solid var(--accent);
      border-radius: 12px;
      padding: 14px 16px;
      margin: 14px 0 18px;
      font-size: 0.95rem;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.86em;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 1px 6px;
    }
    footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.84rem;
      margin-top: 8px;
    }
    @media (max-width: 520px) {
      section.card { padding: 22px 18px; }
      h2 { font-size: 1.2rem; }
    }
  </style>
</head>
<body>
  <main class="container">
    <header>
      <div class="brand"><span class="dot" aria-hidden="true"></span>TechCore X</div>
      <p class="subtitle">Pol\xEDtica de Privacidad \u2022 Privacy Policy &nbsp;|&nbsp; DevCoreX / MrCountryVenezuela &nbsp;|&nbsp; Android (<code>com.techcorex.app</code>)</p>
      <nav class="lang-nav" aria-label="Idioma / Language">
        <a href="#es" class="active">Espa\xF1ol</a>
        <a href="#en">English</a>
      </nav>
    </header>

    <!-- ESPA\xD1OL -->
    <section id="es" class="card" lang="es">
      <div class="section-head">
        <h2>Pol\xEDtica de Privacidad (Espa\xF1ol)</h2>
        <span class="pill">Cero recopilaci\xF3n de datos</span>
      </div>
      <p class="updated">\xDAltima actualizaci\xF3n: ${LAST_UPDATED_ES}</p>

      <div class="highlight">
        <strong>Resumen:</strong> <strong>TechCore X</strong>, desarrollada por <strong>DevCoreX / MrCountryVenezuela</strong>, no recopila, almacena en servidores externos, vende ni comparte datos personales con terceros. No requiere registro ni inicio de sesi\xF3n.
      </div>

      <h3>1. Datos que NO recopilamos</h3>
      <p>TechCore X no solicita ni recopila informaci\xF3n personal identificable, incluyendo:</p>
      <ul>
        <li>Nombre, correo electr\xF3nico, n\xFAmero de tel\xE9fono ni credenciales de cuenta.</li>
        <li>Ubicaci\xF3n GPS precisa o aproximada.</li>
        <li>Contactos, fotograf\xEDas, archivos personales, audio o c\xE1mara.</li>
        <li>Identificadores publicitarios, historial de navegaci\xF3n ni telemetr\xEDa de terceros.</li>
      </ul>

      <h3>2. Conexi\xF3n de red y notificaciones locales</h3>
      <p>La aplicaci\xF3n solo realiza consultas de <strong>solo lectura</strong> cifradas mediante <strong>HTTPS</strong> hacia su API p\xFAblica (<code>https://tech-core-x-api.vercel.app</code>) para obtener especificaciones t\xE9cnicas p\xFAblicas de smartphones y tablets de 38 marcas. Estas consultas no incluyen datos personales ni identificadores del dispositivo.</p>
      <p>Asimismo, TechCore X puede utilizar <strong>notificaciones locales opcionales</strong> para avisarte sobre nuevos lanzamientos de smartphones y tablets; puedes activarlas o desactivarlas en cualquier momento desde Ajustes.</p>

      <h3>3. Almacenamiento exclusivamente local</h3>
      <p>Toda la personalizaci\xF3n y el cat\xE1logo guardado funcionan de forma local en tu dispositivo:</p>
      <ul>
        <li><strong>Favoritos y cach\xE9 del cat\xE1logo:</strong> guardados en una base de datos local SQLite (Room).</li>
        <li><strong>Preferencias:</strong> idioma, tema claro/oscuro, estilo visual, paleta de colores, pa\xEDs seleccionado (para mostrar bandas de red 4G/5G locales) y estado de notificaciones se guardan mediante Android DataStore en el propio tel\xE9fono.</li>
        <li><strong>Panel de hardware:</strong> los datos de RAM, frecuencias de CPU, pantalla, almacenamiento y bater\xEDa mostrados en la pesta\xF1a Inicio se leen directamente del sistema operativo local y nunca salen del dispositivo.</li>
      </ul>
      <p>Puedes borrar todos los datos locales en cualquier momento eliminando el almacenamiento de la app desde los ajustes de Android o desinstalando TechCore X.</p>

      <h3>4. Permisos de Android</h3>
      <ul>
        <li><code>INTERNET</code> y <code>ACCESS_NETWORK_STATE</code>: necesarios para descargar especificaciones t\xE9cnicas p\xFAblicas mediante HTTPS.</li>
        <li><code>ACCESS_WIFI_STATE</code>: usado \xFAnicamente en el panel local de hardware para mostrar el estado de conexi\xF3n Wi-Fi.</li>
        <li><code>POST_NOTIFICATIONS</code> (opcional): solo si activas avisos de nuevos lanzamientos en tu dispositivo.</li>
      </ul>

      <h3>5. Servicios de terceros y menores</h3>
      <p>TechCore X no integra SDKs de publicidad ni herramientas de seguimiento/anal\xEDtica de terceros, y no recopila informaci\xF3n de ni\xF1os ni menores de 13 a\xF1os.</p>

      <h3>6. Cambios en esta pol\xEDtica</h3>
      <p>Si en el futuro se actualizan las funciones de la aplicaci\xF3n, esta p\xE1gina reflejar\xE1 la fecha de la \xFAltima revisi\xF3n.</p>

      <h3>7. Contacto</h3>
      <p><strong>TechCore X</strong> es desarrollada por <strong>DevCoreX / MrCountryVenezuela</strong>. Si tienes preguntas, sugerencias o solicitudes relacionadas con esta Pol\xEDtica de Privacidad, escr\xEDbenos a: <a href="mailto:devcorexofficial@gmail.com" style="color: var(--accent); font-weight: 600;">devcorexofficial@gmail.com</a>.</p>
    </section>

    <!-- ENGLISH -->
    <section id="en" class="card" lang="en">
      <div class="section-head">
        <h2>Privacy Policy (English)</h2>
        <span class="pill">Zero data collection</span>
      </div>
      <p class="updated">Last updated: ${LAST_UPDATED_EN}</p>

      <div class="highlight">
        <strong>Summary:</strong> <strong>TechCore X</strong>, developed by <strong>DevCoreX / MrCountryVenezuela</strong>, does not collect, store on external servers, sell, or share any personal data with third parties. No account registration or sign-in is required.
      </div>

      <h3>1. Data We Do NOT Collect</h3>
      <p>TechCore X does not request or collect personally identifiable information, including:</p>
      <ul>
        <li>Name, email address, phone number, or account credentials.</li>
        <li>Precise or approximate GPS location.</li>
        <li>Contacts, photos, personal files, microphone audio, or camera data.</li>
        <li>Advertising identifiers, browsing history, or third-party analytics telemetry.</li>
      </ul>

      <h3>2. Network Connection &amp; Local Notifications</h3>
      <p>The app only performs <strong>read-only</strong> encrypted <strong>HTTPS</strong> requests to its public API (<code>https://tech-core-x-api.vercel.app</code>) to retrieve publicly available technical specifications for smartphones and tablets across 38 brands. Requests do not contain personal user data or device identifiers.</p>
      <p>TechCore X may also send <strong>optional local notifications</strong> to alert you about newly announced smartphones and tablets; you can enable or disable them at any time in Settings.</p>

      <h3>3. Strictly Local On-Device Storage</h3>
      <p>All saved content and user preferences stay exclusively on your device:</p>
      <ul>
        <li><strong>Favorites &amp; catalog cache:</strong> stored in a local SQLite database (Room).</li>
        <li><strong>Preferences:</strong> language, light/dark theme, interface style, color palette, selected country (used to adapt local 4G/5G network band hints), and notification toggle are saved locally via Android DataStore.</li>
        <li><strong>Hardware dashboard:</strong> RAM, CPU frequencies, display, storage, and battery metrics on the Home tab are read locally from the operating system and never transmitted off the device.</li>
      </ul>
      <p>You can delete all local data at any time by clearing the app's storage in Android Settings or uninstalling TechCore X.</p>

      <h3>4. Android Permissions</h3>
      <ul>
        <li><code>INTERNET</code> and <code>ACCESS_NETWORK_STATE</code>: required to fetch public technical specifications over HTTPS.</li>
        <li><code>ACCESS_WIFI_STATE</code>: used strictly on-device in the hardware dashboard to display Wi-Fi link status.</li>
        <li><code>POST_NOTIFICATIONS</code> (optional): only used if you enable local notifications for new device launches.</li>
      </ul>

      <h3>5. Third-Party Services &amp; Children's Privacy</h3>
      <p>TechCore X does not include third-party advertising SDKs or tracking/analytics tools, and does not collect information from children under 13.</p>

      <h3>6. Changes to This Policy</h3>
      <p>If app features change in the future, this page will be updated with a revised effective date.</p>

      <h3>7. Contact</h3>
      <p><strong>TechCore X</strong> is developed by <strong>DevCoreX / MrCountryVenezuela</strong>. If you have any questions, feedback, or inquiries regarding this Privacy Policy, please contact us at: <a href="mailto:devcorexofficial@gmail.com" style="color: var(--accent); font-weight: 600;">devcorexofficial@gmail.com</a>.</p>
    </section>

    <footer>
      TechCore X \u2022 v1.0.0 &nbsp;|&nbsp; DevCoreX / MrCountryVenezuela &nbsp;|&nbsp; <a href="mailto:devcorexofficial@gmail.com" style="color: var(--muted);">devcorexofficial@gmail.com</a>
    </footer>
  </main>
</body>
</html>`;
}

// src/routes/api.ts
import { Hono } from "hono";

// src/services/cache.ts
import NodeCache from "node-cache";
var TTL_LIST_SECONDS = 6 * 60 * 60;
var TTL_CDN_LIST_SECONDS = 30 * 60;
var TTL_SEARCH_SECONDS = 60 * 60;
var TTL_DEVICE_SECONDS = 24 * 60 * 60;
var TTL_EXACT_DATE_SECONDS = 7 * 24 * 60 * 60;
var TTL_MAKERS_SECONDS = 24 * 60 * 60;
var MAX_STALE_ENTRIES = 2500;
var CacheService = class {
  cache = new NodeCache({
    stdTTL: TTL_LIST_SECONDS,
    checkperiod: 600,
    useClones: false
  });
  staleStore = /* @__PURE__ */ new Map();
  inFlight = /* @__PURE__ */ new Map();
  get(key) {
    return this.cache.get(key);
  }
  set(key, value, ttlSeconds) {
    const entry = { value, storedAtMs: Date.now() };
    this.cache.set(key, entry, ttlSeconds);
    if (this.staleStore.has(key)) {
      this.staleStore.delete(key);
    }
    this.staleStore.set(key, entry);
    if (this.staleStore.size > MAX_STALE_ENTRIES) {
      const oldestKey = this.staleStore.keys().next().value;
      if (oldestKey !== void 0) {
        this.staleStore.delete(oldestKey);
      }
    }
    return entry;
  }
  getStale(key) {
    return this.staleStore.get(key);
  }
  delete(key) {
    this.cache.del(key);
    this.staleStore.delete(key);
  }
  deleteByPrefix(prefix) {
    let removed = 0;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.del(key);
        removed++;
      }
    }
    for (const key of [...this.staleStore.keys()]) {
      if (key.startsWith(prefix)) {
        this.staleStore.delete(key);
        removed++;
      }
    }
    return removed;
  }
  triggerRefresh(key, ttlSeconds, loader, options) {
    const existingPromise = this.inFlight.get(key);
    if (existingPromise) {
      return existingPromise;
    }
    const loadPromise = (async () => {
      try {
        const value = await loader();
        const shouldCache = options?.shouldCache ? options.shouldCache(value) : true;
        const isValid = options?.isValid ? options.isValid(value) : true;
        if (shouldCache && isValid) {
          return this.set(key, value, ttlSeconds);
        }
        return { value, storedAtMs: Date.now() };
      } finally {
        this.inFlight.delete(key);
      }
    })();
    this.inFlight.set(key, loadPromise);
    return loadPromise;
  }
  /**
   * Resolves a cache key using node-cache + single-flight request coalescing +
   * stale-while-revalidate (serves stale immediately and refreshes in background).
   * Automatically purges corrupt or empty entries when `isValid` returns false.
   */
  async getOrLoad(key, ttlSeconds, loader, options) {
    const isValid = options?.isValid;
    const cached = this.get(key);
    if (cached) {
      if (!isValid || isValid(cached.value)) {
        return {
          value: cached.value,
          cacheStatus: "HIT",
          storedAtMs: cached.storedAtMs
        };
      }
      this.cache.del(key);
    }
    const stale = this.getStale(key);
    if (stale && isValid && !isValid(stale.value)) {
      this.staleStore.delete(key);
    } else if (stale && options?.swr !== false) {
      void this.triggerRefresh(key, ttlSeconds, loader, options).catch(() => {
      });
      return {
        value: stale.value,
        cacheStatus: "STALE",
        storedAtMs: stale.storedAtMs
      };
    }
    try {
      const entry = await this.triggerRefresh(key, ttlSeconds, loader, options);
      return {
        value: entry.value,
        cacheStatus: "MISS",
        storedAtMs: entry.storedAtMs
      };
    } catch (error) {
      const fallbackStale = this.getStale(key);
      if (fallbackStale && (!isValid || isValid(fallbackStale.value))) {
        return {
          value: fallbackStale.value,
          cacheStatus: "STALE",
          storedAtMs: fallbackStale.storedAtMs
        };
      }
      throw error;
    }
  }
  valuesWithPrefix(prefix) {
    const out = [];
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        const entry = this.cache.get(key);
        if (entry) out.push(entry.value);
      }
    }
    return out;
  }
  stats() {
    const raw = this.cache.getStats();
    return {
      keys: this.cache.keys().length,
      staleKeys: this.staleStore.size,
      inFlight: this.inFlight.size,
      hits: raw.hits,
      misses: raw.misses
    };
  }
};
var cacheService = new CacheService();

// src/config/deviceFilter.ts
var EXCLUDED_NAME_PATTERNS = [
  /\bwatch(es|\d+)?\b/i,
  /\bsmartwatch\d*\b/i,
  /\banywise\b/i,
  /\bw1\b/i,
  /\bband\s*\d*\b/i,
  /\bmi\s*band\b/i,
  /\bgear\s*(s\d|fit|live|iconx|vr|360)?\b/i,
  /\bfit(\s*\d+|\s*pro|\s*se|\s*lite|\s*mini|\s*e|\s*new)?\b/i,
  /\bgalaxy\s*fit\d*\b/i,
  /\bstrap\b/i,
  /\bwrist\b/i,
  /\bbuds\d*(\s*\d|\s*pro|\s*fe|\s*live|\s*air|\s*lite|\s*studio|\s*t)?\b/i,
  /\bairpods\d*\b/i,
  /\bfreebuds\d*\b/i,
  /\bfreeclip\d*\b/i,
  /\benco\b/i,
  /\bpods\d*\b/i,
  /\bearbuds?\d*\b/i,
  /\bheadphones?\b/i,
  /\bheadset\b/i,
  /\bneckband\b/i,
  /\bring\d*(\s*\d|\s*air|\s*pro|\s*gen)?\b/i,
  /\bsmart\s*ring\b/i,
  /\b(matebook|magicbook|galaxy\s*book|redmibook|thinkbook|macbook|chromebook|zenbook|vivobook|laptop|notebook|ultrabook)\d*\b/i,
  /\bbook\s*(\d+|pro|ultra|edge|flex|alpha|go|s)\b/i,
  /\brouter\b/i,
  /\bmodem\b/i,
  /\bcpe\b/i,
  /\bhotspot\b/i,
  /\bmifi\b/i,
  /\b(smart\s*)?tv\b/i,
  /\btelevision\b/i,
  /\bprojector\b/i,
  /\bmonitor\b/i,
  /\bsoundbar\b/i,
  /\bspeaker\b/i,
  /\bhomepod\b/i,
  /\bglasses\b/i,
  /\bairtag\b/i,
  /\bsmarttag\b/i,
  /\btracker\b/i,
  /\bpencil\b/i,
  /\bstylus\b/i,
  /\bkeyboard\b/i,
  /\bcharger\b/i,
  /\bpower\s*bank\b/i,
  /\bvision\s*pro\b/i,
  /\bgear\s*vr\b/i,
  /\bvr\s*(headset|glasses|goggles|one|box)\b/i,
  /\b(galaxy|android|apple)\s+xr\b/i,
  /\bxr\s*(headset|glasses|goggles)\b/i
];
var EXCLUDED_TOOLTIP_PATTERNS = [
  /\b(smartwatch|fitness\s+band|wireless\s+earbuds|smart\s+ring|laptop|router|television)\b/i,
  /\bwatchos\b/i,
  /\bwear\s*os\b/i,
  /\b(anywise|wrist|strap)\b/i
];
var TABLET_PATTERNS = [
  /\bipad\b/i,
  /\bgalaxy\s*tab\b/i,
  /\bmatepad\b/i,
  /\blegion\s*tab\b/i,
  /\b(xiaomi|redmi|poco|oppo|oneplus|realme|vivo|honor|iqoo|lenovo|huawei|tcl|doogee|blackview|ulefone|tecno|infinix|itel|sharp|sony|htc|nokia|motorola|moto|blu|lava|lg|zte|nubia|redmagic|asus)\s+(pad|tab|slate)\b/i,
  /\bpad(\s*(pro|air|ultra|max|mini|lite|se|go|fe|neo|\d|plus|\+))+\b/i,
  /\btab(\s*(pro|air|ultra|max|mini|lite|se|go|fe|neo|s\d|a\d|m\d|p\d|\d|plus|\+))+\b/i,
  /\b(pad|tab)\d+\b/i,
  /\bpixel\s*tablet\b/i,
  /\btablet\b/i,
  /\bmediapad\b/i,
  /\bmagicpad\b/i,
  /\bzenpad\b/i,
  /\bxperia\s*z?\d*\s*tablet\b/i,
  /\bnokia\s*t\d{2}\b/i,
  /\bnxtpaper\s*\d{2}\b/i,
  /\bideatab\b/i,
  /\byoga\s*tab\b/i
];
var EXCLUDED_BRAND_PATTERNS = [
  /\bblack\s*shark\b/i,
  /\bhmd\b/i
];
var VERIFIED_CLASSIC_PHONE_PATTERNS = [
  /\bnokia\s+(1\d{2,3}|2\d{2,3}|3\d{2,3}|5\d{2,3}|6\d{2,3}|7\d{2,3}|8\d{2,3}|asha|[cexn]\d)/i,
  /\balcatel\s+(10\d{2}|20\d{2}|30\d{2}|ot[-\s]?\d|one\s*touch)/i,
  /\bmotorola\s+(razr\s*v|v\d|c\d|l\d|f3|w\d{3}|gleam|ex\d)/i,
  /\bsony(?:\s+ericsson)?\s+[kwczjt]\d{3}/i,
  /\bsamsung\s+(gt-|sgh-|e\d{3}|b\d{3}|c\d{3}|metro|guru|keystone)/i,
  /\blg\s+(kp|kf|kg|gb|gd|gm|gs|gu|cookie|chocolate|shine|wine)/i,
  /\bitel\s+(it\d{4}|magic|super\s*guru|power\s*\d{3}|value\s*\d{3})/i,
  /\blava\s+(a\d|hero|gem|captain|arc|kkt)/i,
  /\bmicromax\s+(x\d{3}|joy|bharat\s*1)/i,
  /\bblu\s+(zoey|tank|diva|jenny|t\d{3}|z\d)/i
];
function extractDisplayInchesFromText(text) {
  if (!text) return 0;
  const m = text.match(/(\d+(?:\.\d+)?)\s*[\u2033"\u201d]?\s*(?:inch(?:es)?\s*)?display/i);
  if (!m) return 0;
  const val = Number.parseFloat(m[1]);
  return Number.isFinite(val) ? val : 0;
}
function isVerifiedClassicPhone(rawName, tooltip) {
  const combined = `${rawName} ${tooltip}`;
  if (/\b(watch|smartwatch|watchos|wear\s*os|rtos|heart\s*rate|spo2|fitness|wrist|strap|anywise)\b/i.test(combined)) {
    return false;
  }
  const annMatch = tooltip.match(/Announced\s+(?:[A-Za-z]+\s+)?(199\d|20\d{2})\b/i);
  const announcedYear = annMatch ? Number.parseInt(annMatch[1], 10) : null;
  if (announcedYear !== null && announcedYear <= 2015 && /\b(phone|smartphone)\b/i.test(tooltip)) {
    return true;
  }
  if (VERIFIED_CLASSIC_PHONE_PATTERNS.some((re) => re.test(rawName))) {
    return true;
  }
  if (/\bfeature\s+phone\b/i.test(tooltip)) {
    return true;
  }
  return false;
}
function isExcludedDevice(rawName, href = "", tooltip = "", displaySizeInches = 0) {
  const combined = `${rawName} ${href.replace(/[-_/.]/g, " ")}`;
  if (EXCLUDED_BRAND_PATTERNS.some((re) => re.test(combined))) {
    return true;
  }
  if (EXCLUDED_NAME_PATTERNS.some((re) => re.test(combined))) {
    return true;
  }
  if (tooltip && EXCLUDED_TOOLTIP_PATTERNS.some((re) => re.test(tooltip))) {
    return true;
  }
  const inches = displaySizeInches > 0 ? displaySizeInches : extractDisplayInchesFromText(tooltip);
  if (inches > 0 && inches < 2.5 && !isVerifiedClassicPhone(rawName, tooltip)) {
    return true;
  }
  return false;
}
function detectDeviceType(rawName, tooltip = "") {
  if (TABLET_PATTERNS.some((re) => re.test(rawName))) {
    return "tablet";
  }
  if (tooltip && /\bandroid\s+tablet\b|\bipados\s+tablet\b|\btablet\b/i.test(tooltip)) {
    return "tablet";
  }
  const sizeMatch = tooltip.match(/(\d+(?:\.\d+)?)\s*[\u2033"]\s*display/i);
  if (sizeMatch && !/\b(fold\d*|flip\d*|razr\d*|mate\s*x\d*|magic\s*v\d*|find\s*n\d*|open|duo\d*|tri\d*|phantom\s*v)\b/i.test(
    rawName
  )) {
    const inches = Number.parseFloat(sizeMatch[1]);
    if (Number.isFinite(inches) && inches >= 8.2) {
      return "tablet";
    }
  }
  return "phone";
}

// src/config/countries.ts
var COUNTRIES = {
  US: { code: "US", regionGroup: "NA", simVariantHint: "Dual eSIM / US mmWave" },
  MX: { code: "MX", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  ES: { code: "ES", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  BR: { code: "BR", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (Anatel)" },
  PT: { code: "PT", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  AR: { code: "AR", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  CO: { code: "CO", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  CL: { code: "CL", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  PE: { code: "PE", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  VE: { code: "VE", regionGroup: "LATAM", simVariantHint: "Dual Nano-SIM (LATAM)" },
  DO: { code: "DO", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (Global)" },
  EC: { code: "EC", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  GT: { code: "GT", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  CR: { code: "CR", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  PA: { code: "PA", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  UY: { code: "UY", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  PY: { code: "PY", regionGroup: "LATAM", simVariantHint: "Nano-SIM + eSIM (LATAM)" },
  BO: { code: "BO", regionGroup: "LATAM", simVariantHint: "Dual Nano-SIM" },
  CA: { code: "CA", regionGroup: "NA", simVariantHint: "Nano-SIM + eSIM (NA)" },
  GB: { code: "GB", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (UK/EU)" },
  DE: { code: "DE", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  FR: { code: "FR", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  IT: { code: "IT", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  NL: { code: "NL", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  PL: { code: "PL", regionGroup: "EU", simVariantHint: "Nano-SIM + eSIM (EU)" },
  CN: { code: "CN", regionGroup: "CN", simVariantHint: "Dual Nano-SIM (CN)" },
  JP: { code: "JP", regionGroup: "APAC", simVariantHint: "Nano-SIM + eSIM (JP FeliCa)" },
  KR: { code: "KR", regionGroup: "APAC", simVariantHint: "Nano-SIM + eSIM (KR)" },
  IN: { code: "IN", regionGroup: "IN", simVariantHint: "Dual Nano-SIM (IN)" },
  ID: { code: "ID", regionGroup: "APAC", simVariantHint: "Dual Nano-SIM (ID)" },
  PH: { code: "PH", regionGroup: "APAC", simVariantHint: "Dual Nano-SIM (APAC)" },
  TH: { code: "TH", regionGroup: "APAC", simVariantHint: "Dual Nano-SIM (APAC)" },
  AU: { code: "AU", regionGroup: "APAC", simVariantHint: "Nano-SIM + eSIM (AU)" },
  NZ: { code: "NZ", regionGroup: "APAC", simVariantHint: "Nano-SIM + eSIM (ANZ)" },
  SG: { code: "SG", regionGroup: "APAC", simVariantHint: "Nano-SIM + eSIM (SG)" },
  AE: { code: "AE", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM + eSIM (MEA)" },
  SA: { code: "SA", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM + eSIM (MEA)" },
  ZA: { code: "ZA", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM (MEA)" },
  EG: { code: "EG", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM (MEA)" },
  NG: { code: "NG", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM (MEA)" },
  TR: { code: "TR", regionGroup: "MEA", simVariantHint: "Nano-SIM + eSIM (TR)" },
  AO: { code: "AO", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM (MEA)" },
  MZ: { code: "MZ", regionGroup: "MEA", simVariantHint: "Dual Nano-SIM (MEA)" }
};
function resolveRegionalNote(countryCode) {
  if (!countryCode) return "Global";
  const normalized = countryCode.trim().toUpperCase();
  const found = COUNTRIES[normalized];
  if (!found) return "Global";
  return `${found.regionGroup} (${found.code}) \u2022 ${found.simVariantHint}`;
}

// src/services/gsmarenaScraper.ts
import { load as loadHtml2 } from "cheerio/slim";

// src/services/httpClient.ts
import axios from "axios";

// src/config/userAgents.ts
var BROWSER_PROFILES = [
  {
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
    secChUa: '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
    secChUaPlatform: '"Windows"',
    acceptLanguage: "en-US,en;q=0.9,es;q=0.8"
  },
  {
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
    secChUa: '"Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133"',
    secChUaPlatform: '"macOS"',
    acceptLanguage: "en-US,en;q=0.9"
  },
  {
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0",
    secChUa: '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    secChUaPlatform: '"Windows"',
    acceptLanguage: "en-US,en;q=0.9,es-ES;q=0.8"
  },
  {
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:136.0) Gecko/20100101 Firefox/136.0",
    acceptLanguage: "en-US,en;q=0.8,es;q=0.5"
  },
  {
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
    secChUa: '"Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133"',
    secChUaPlatform: '"Linux"',
    acceptLanguage: "en-US,en;q=0.9"
  },
  {
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7_2) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15",
    acceptLanguage: "en-US,en;q=0.9"
  }
];
var profileCursor = Math.floor(Math.random() * BROWSER_PROFILES.length);
function buildBrowserHeaders(referer = "https://www.gsmarena.com/") {
  const profile = BROWSER_PROFILES[profileCursor % BROWSER_PROFILES.length];
  profileCursor = (profileCursor + 1) % BROWSER_PROFILES.length;
  const headers = {
    "User-Agent": profile.userAgent,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": profile.acceptLanguage,
    "Accept-Encoding": "gzip, deflate, br",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    Referer: referer,
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "same-origin",
    "Sec-Fetch-User": "?1",
    DNT: "1"
  };
  if (profile.secChUa) {
    headers["Sec-CH-UA"] = profile.secChUa;
    headers["Sec-CH-UA-Mobile"] = "?0";
  }
  if (profile.secChUaPlatform) {
    headers["Sec-CH-UA-Platform"] = profile.secChUaPlatform;
  }
  return headers;
}

// src/services/httpClient.ts
var UpstreamError = class extends Error {
  constructor(message, statusCode = 502, retryable = false) {
    super(message);
    this.statusCode = statusCode;
    this.retryable = retryable;
    this.name = "UpstreamError";
  }
  statusCode;
  retryable;
};
var DEFAULT_TIMEOUT_MS = 6500;
var DEFAULT_MAX_RETRIES = 1;
var BASE_BACKOFF_MS = 850;
var DEFAULT_RATE_LIMIT_COOLDOWN_MS = 2e4;
var rateLimitCooldownUntil = 0;
function isRateLimited() {
  return Date.now() < rateLimitCooldownUntil;
}
function noteRateLimit(cooldownMs = DEFAULT_RATE_LIMIT_COOLDOWN_MS) {
  const until = Date.now() + Math.max(5e3, cooldownMs);
  if (until > rateLimitCooldownUntil) {
    rateLimitCooldownUntil = until;
  }
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function computeBackoffMs(attempt) {
  const exp = BASE_BACKOFF_MS * 2 ** attempt;
  const jitter = Math.floor(Math.random() * 150);
  return exp + jitter;
}
function isBlockedHtml(html) {
  const snippet = html.slice(0, 4e3).toLowerCase();
  return snippet.includes("just a moment...") || snippet.includes("cf-browser-verification") || snippet.includes("too many requests") || snippet.includes("captcha-delivery") || snippet.includes("turnstile");
}
async function fetchHtml(url, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const retryOn429 = options.retryOn429 ?? true;
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get(url, {
        timeout: timeoutMs,
        signal: AbortSignal.timeout(timeoutMs),
        maxRedirects: 5,
        responseType: "text",
        decompress: true,
        headers: buildBrowserHeaders(options.referer),
        validateStatus: () => true
      });
      const status = response.status;
      const body = typeof response.data === "string" ? response.data : String(response.data ?? "");
      if (status >= 200 && status < 300) {
        if (isBlockedHtml(body)) {
          noteRateLimit();
          lastError = new UpstreamError("Upstream anti-bot challenge detected", 429, retryOn429);
          if (retryOn429 && attempt < maxRetries) {
            await sleep(computeBackoffMs(attempt));
            continue;
          }
          throw lastError;
        }
        return body;
      }
      if (status === 404) {
        throw new UpstreamError(`Resource not found upstream (${url})`, 404, false);
      }
      if (status === 429) {
        const retryAfterHeader = response.headers["retry-after"];
        const retryAfterSec = retryAfterHeader ? Number(retryAfterHeader) : NaN;
        const cooldownMs = Number.isFinite(retryAfterSec) && retryAfterSec > 0 ? Math.min(12e4, retryAfterSec * 1e3 + 2e3) : DEFAULT_RATE_LIMIT_COOLDOWN_MS;
        noteRateLimit(cooldownMs);
        lastError = new UpstreamError("Upstream rate limit exceeded (HTTP 429)", 429, retryOn429);
        if (retryOn429 && attempt < maxRetries) {
          const waitMs = Number.isFinite(retryAfterSec) && retryAfterSec > 0 && retryAfterSec <= 5 ? retryAfterSec * 1e3 + 150 : computeBackoffMs(attempt);
          await sleep(waitMs);
          continue;
        }
        throw lastError;
      }
      if (status >= 500 && status < 600) {
        lastError = new UpstreamError(`Upstream server error (HTTP ${status})`, 502, true);
        if (attempt < maxRetries) {
          await sleep(computeBackoffMs(attempt));
          continue;
        }
        throw lastError;
      }
      throw new UpstreamError(`Unexpected upstream status (HTTP ${status})`, 502, false);
    } catch (error) {
      if (error instanceof UpstreamError) {
        if (!error.retryable || attempt >= maxRetries) {
          throw error;
        }
        lastError = error;
        await sleep(computeBackoffMs(attempt));
        continue;
      }
      const axiosErr = error;
      const code = axiosErr.code ?? "";
      const isTimeout = code === "ECONNABORTED" || code === "ETIMEDOUT" || code === "ERR_CANCELED" || axiosErr.name === "TimeoutError" || axiosErr.name === "AbortError";
      lastError = new UpstreamError(
        isTimeout ? `Upstream request timed out after ${timeoutMs}ms` : `Upstream network error: ${axiosErr.message}`,
        isTimeout ? 504 : 502,
        true
      );
      if (attempt < maxRetries) {
        await sleep(computeBackoffMs(attempt));
        continue;
      }
      throw lastError;
    }
  }
  throw lastError instanceof Error ? lastError : new UpstreamError("Failed to fetch upstream HTML", 502, false);
}
async function runWithConcurrency(items, concurrency, deadlineMs, worker) {
  const results = new Array(items.length).fill(null);
  const startedAt = Date.now();
  let nextIndex = 0;
  const runner = async () => {
    while (true) {
      const idx = nextIndex++;
      if (idx >= items.length) return;
      const remainingMs = deadlineMs - (Date.now() - startedAt);
      if (remainingMs <= 350) return;
      try {
        results[idx] = await worker(items[idx], remainingMs);
      } catch {
        results[idx] = null;
      }
    }
  };
  const poolSize = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: poolSize }, () => runner()));
  return results;
}

// src/services/specParser.ts
import { load as loadHtml } from "cheerio/slim";
function cleanText(input) {
  if (!input) return "";
  return input.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}
function normalizeHighResImageUrl(rawUrl) {
  const cleaned = cleanText(rawUrl);
  if (!cleaned || cleaned.startsWith("data:")) return null;
  let normalized = cleaned;
  if (normalized.startsWith("//")) {
    normalized = `https:${normalized}`;
  } else if (normalized.startsWith("/")) {
    normalized = `https://www.gsmarena.com${normalized}`;
  } else if (normalized.startsWith("http://")) {
    normalized = `https://${normalized.slice("http://".length)}`;
  }
  normalized = normalized.replace(/\/vv\/(?:smallpic|thumbs?)\//i, "/vv/bigpic/").replace(/\/imgroot\/news\/(\d+)\/(\d+)\/([^/]+)\/-344x215\//i, "/imgroot/news/$1/$2/$3/").replace(/[-_](?:thumb|small)(\.(?:jpe?g|png|webp))(?=[?#]|$)/i, "$1");
  try {
    const parsed = new URL(normalized);
    for (const param of ["w", "width", "h", "height", "resize", "q", "quality", "fit"]) {
      parsed.searchParams.delete(param);
    }
    normalized = parsed.toString();
  } catch {
  }
  return normalized;
}
function pickBestSrcsetUrl(srcset) {
  const raw = cleanText(srcset);
  if (!raw) return null;
  let bestUrl = null;
  let bestScore = -1;
  for (const part of raw.split(",")) {
    const tokens = part.trim().split(/\s+/);
    if (!tokens[0]) continue;
    const descriptor = tokens[1] ?? "";
    const num = Number.parseFloat(descriptor);
    const score = Number.isFinite(num) ? num : 1;
    if (score >= bestScore) {
      bestScore = score;
      bestUrl = tokens[0];
    }
  }
  return bestUrl;
}
var MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var MONTH_MAP = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11
};
var MIN_VALID_RELEASE_YEAR = 2e3;
function getMaxValidReleaseYear() {
  return (/* @__PURE__ */ new Date()).getUTCFullYear();
}
function isValidReleaseYear(year) {
  return Number.isInteger(year) && year >= MIN_VALID_RELEASE_YEAR && year <= getMaxValidReleaseYear();
}
function parseDateComponents(raw) {
  const s = cleanText(raw);
  if (!s) return null;
  const maxYear = getMaxValidReleaseYear();
  const isValidYr = (yr) => yr >= 1990 && yr <= maxYear;
  const isValidDay = (d) => d >= 1 && d <= 31;
  const iso = s.match(/\b(199\d|20\d{2})-(\d{2})-(\d{2})(?=$|[\sT/.,;)])/);
  if (iso) {
    const year = Number.parseInt(iso[1], 10);
    const month = Number.parseInt(iso[2], 10) - 1;
    const day = Number.parseInt(iso[3], 10);
    if (isValidYr(year) && month >= 0 && month <= 11 && isValidDay(day)) {
      return { year, month, day, hasMonth: true, hasDay: true };
    }
  }
  const dmySlash = s.match(/^(\d{2})\/(\d{2})\/(199\d|20\d{2})$/);
  if (dmySlash) {
    const day = Number.parseInt(dmySlash[1], 10);
    const month = Number.parseInt(dmySlash[2], 10) - 1;
    const year = Number.parseInt(dmySlash[3], 10);
    if (isValidYr(year) && month >= 0 && month <= 11 && isValidDay(day)) {
      return { year, month, day, hasMonth: true, hasDay: true };
    }
  }
  const mySlash = s.match(/^(\d{2})\/(199\d|20\d{2})$/);
  if (mySlash) {
    const month = Number.parseInt(mySlash[1], 10) - 1;
    const year = Number.parseInt(mySlash[2], 10);
    if (isValidYr(year) && month >= 0 && month <= 11) {
      return { year, month, day: 0, hasMonth: true, hasDay: false };
    }
  }
  for (const m of s.matchAll(/\b(199\d|20\d{2})\s*,?\s*([A-Za-z]+)\s*,?\s*(\d{1,2})\b/gi)) {
    const year = Number.parseInt(m[1], 10);
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    const day = Number.parseInt(m[3], 10);
    if (isValidYr(year) && monthIdx !== void 0 && isValidDay(day)) {
      return { year, month: monthIdx, day, hasMonth: true, hasDay: true };
    }
  }
  for (const m of s.matchAll(/\b(\d{1,2})\s*,?\s*([A-Za-z]+)\s*,?\s*(199\d|20\d{2})\b/gi)) {
    const day = Number.parseInt(m[1], 10);
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    const year = Number.parseInt(m[3], 10);
    if (isValidYr(year) && monthIdx !== void 0 && isValidDay(day)) {
      return { year, month: monthIdx, day, hasMonth: true, hasDay: true };
    }
  }
  for (const m of s.matchAll(/\b([A-Za-z]+)\s+(\d{1,2})\s*,?\s*(199\d|20\d{2})\b/gi)) {
    const monthIdx = MONTH_MAP[m[1].toLowerCase()];
    const day = Number.parseInt(m[2], 10);
    const year = Number.parseInt(m[3], 10);
    if (isValidYr(year) && monthIdx !== void 0 && isValidDay(day)) {
      return { year, month: monthIdx, day, hasMonth: true, hasDay: true };
    }
  }
  for (const m of s.matchAll(/\b(199\d|20\d{2})\s*,?\s*([A-Za-z]+)\b/gi)) {
    const year = Number.parseInt(m[1], 10);
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    if (isValidYr(year) && monthIdx !== void 0) {
      return { year, month: monthIdx, day: 0, hasMonth: true, hasDay: false };
    }
  }
  for (const m of s.matchAll(/\b([A-Za-z]+)\s*,?\s*(199\d|20\d{2})\b/gi)) {
    const monthIdx = MONTH_MAP[m[1].toLowerCase()];
    const year = Number.parseInt(m[2], 10);
    if (isValidYr(year) && monthIdx !== void 0) {
      return { year, month: monthIdx, day: 0, hasMonth: true, hasDay: false };
    }
  }
  for (const m of s.matchAll(/\b(199\d|20\d{2})\b/g)) {
    const year = Number.parseInt(m[1], 10);
    if (isValidYr(year)) {
      return { year, month: -1, day: 0, hasMonth: false, hasDay: false };
    }
  }
  return null;
}
function extractActualReleasedClause(statusText) {
  const s = cleanText(statusText);
  if (!s) return "";
  const relMatch = s.match(/\breleased\s+([^;|)]+?)(?:\.(?:\s|$)|$)/i);
  return relMatch ? cleanText(relMatch[1]) : "";
}
function extractExpectedReleaseClause(statusText) {
  const s = cleanText(statusText);
  if (!s) return "";
  const expMatch = s.match(/\bexp\.\s*release\s+([^;|)]+?)(?:\.(?:\s|$)|$)/i);
  return expMatch ? cleanText(expMatch[1]) : "";
}
function extractReleasedClause(statusText) {
  return extractActualReleasedClause(statusText) || extractExpectedReleaseClause(statusText);
}
function parseExactReleaseTimestamp(announcedDate, releasedDate = "", statusRaw = "") {
  const candidates = [
    extractActualReleasedClause(statusRaw),
    releasedDate,
    announcedDate,
    extractExpectedReleaseClause(statusRaw),
    statusRaw
  ];
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && parsed.hasDay) {
      return {
        timestampMs: Date.UTC(parsed.year, parsed.month, parsed.day),
        hasMonth: true,
        hasDay: true
      };
    }
  }
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth) {
      return {
        timestampMs: Date.UTC(parsed.year, parsed.month, 1),
        hasMonth: true,
        hasDay: false
      };
    }
  }
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed) {
      return {
        timestampMs: Date.UTC(parsed.year, 0, 1),
        hasMonth: false,
        hasDay: false
      };
    }
  }
  return { timestampMs: 0, hasMonth: false, hasDay: false };
}
function hasRealReleaseDate(device) {
  const statusRaw = device.specs?.summary?.status_raw ?? "";
  const releasedDate = device.released_date ?? device.specs?.summary?.released_date ?? "";
  const announcedDate = device.announced_date || device.specs?.summary?.announced_date || "";
  return parseExactReleaseTimestamp(announcedDate, releasedDate, statusRaw).hasMonth;
}
function isUpcomingOrUnannounced(device) {
  const statusRaw = (device.specs?.summary?.status_raw ?? "").toLowerCase();
  const announced = (device.announced_date || "").toLowerCase();
  const combined = `${statusRaw} ${announced}`;
  if (device.status === "rumored") return true;
  if (/not\s+announced(\s+yet)?|rumou?red|cancelled|canceled|discontinued/i.test(combined)) {
    return true;
  }
  if (hasRealReleaseDate(device) && !/rumou?red|cancelled|canceled/i.test(statusRaw)) {
    return false;
  }
  if (device.status === "upcoming") return true;
  if (/coming\s+soon|exp\.\s*release/i.test(combined)) return true;
  if (statusRaw && !/available|released/i.test(statusRaw)) {
    return true;
  }
  return false;
}
function isValidLatestDevice(device) {
  if (isUpcomingOrUnannounced(device)) return false;
  if (!hasRealReleaseDate(device)) return false;
  if (!device.display_size_inches || device.display_size_inches <= 0) return false;
  if (!device.battery_mah || device.battery_mah <= 0) return false;
  return true;
}
function parseReleaseYear(yearText, statusText) {
  const maxYear = getMaxValidReleaseYear();
  const extractValid = (text) => {
    const matches = [...text.matchAll(/\b(20\d{2}|199\d)\b/g)];
    for (const m of matches) {
      const yr = Number.parseInt(m[1], 10);
      if (yr >= MIN_VALID_RELEASE_YEAR && yr <= maxYear) {
        return yr;
      }
    }
    return 0;
  };
  const fromAnnounced = extractValid(yearText);
  if (fromAnnounced > 0) return fromAnnounced;
  const relSegment = statusText.match(/(?:released|exp\.\s*release)\s+[^.;]+/i)?.[0] ?? "";
  return extractValid(relSegment);
}
function parseAnnouncedDate(yearText) {
  const cleaned = cleanText(yearText);
  if (!cleaned) return "";
  const parsed = parseDateComponents(cleaned);
  if (parsed) {
    if (parsed.hasMonth && parsed.hasDay) {
      return `${MONTH_NAMES[parsed.month]} ${parsed.day}, ${parsed.year}`;
    }
    if (parsed.hasMonth) {
      return `${MONTH_NAMES[parsed.month]} ${parsed.year}`;
    }
    const quarterMatch = cleaned.match(/\b(Q[1-4])\b/i);
    if (quarterMatch && isValidReleaseYear(parsed.year)) {
      return `${quarterMatch[1].toUpperCase()} ${parsed.year}`;
    }
    if (isValidReleaseYear(parsed.year)) {
      return String(parsed.year);
    }
  }
  return cleaned;
}
function parseReleasedDate(statusText) {
  return extractReleasedClause(statusText);
}
function parseDeviceStatus(statusText) {
  const lower = statusText.toLowerCase();
  if (lower.includes("rumored") || lower.includes("cancelled") || lower.includes("canceled")) {
    return "rumored";
  }
  if (lower.includes("coming soon") || lower.includes("exp. release") || lower.includes("not announced")) {
    return "upcoming";
  }
  return "available";
}
function parseFirstInt(text, pattern) {
  const match = text.match(pattern);
  if (!match) return 0;
  const parsed = Number.parseInt(match[1].replace(/,/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}
function parseFirstFloat(text, pattern) {
  const match = text.match(pattern);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[1]);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}
function parseDimensionsMm(dimensions) {
  const match = dimensions.match(
    /(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*mm/i
  );
  if (!match) return { lengthMm: 0, widthMm: 0, thicknessMm: 0 };
  return {
    lengthMm: Number.parseFloat(match[1]),
    widthMm: Number.parseFloat(match[2]),
    thicknessMm: Number.parseFloat(match[3])
  };
}
function parseRefreshRate(displayType) {
  const matches = [...displayType.matchAll(/\b(60|90|120|144|165|185|240)\s*Hz\b/gi)];
  if (matches.length === 0) return 60;
  return Math.max(...matches.map((m) => Number.parseInt(m[1], 10)));
}
function parsePeakBrightness(displayType) {
  const peakMatch = displayType.match(/(\d{3,5})\s*nits?\s*\(peak\)/i);
  if (peakMatch) return Number.parseInt(peakMatch[1], 10);
  const allMatches = [...displayType.matchAll(/(\d{3,5})\s*nits?/gi)];
  if (allMatches.length === 0) return 0;
  return Math.max(...allMatches.map((m) => Number.parseInt(m[1], 10)));
}
function parseDisplayFeatures(displayType) {
  const parts = displayType.split(",").map((p) => p.trim()).filter(
    (p) => /(Hz|HDR|Dolby|nits|PWM|LTPO|color|1B|68B|Always-on|Ultra HDR|True Tone|ProMotion|DC dimming)/i.test(
      p
    )
  );
  return [...new Set(parts)].join(", ");
}
function parseIpRating(bodyOther, build) {
  const combined = `${bodyOther} ${build}`;
  const matches = [...combined.matchAll(/\b(IP\d{2}[A-Z]?|MIL-STD-810[A-Z]?)\b/gi)];
  if (matches.length === 0) return "";
  return [...new Set(matches.map((m) => m[1].toUpperCase()))].join(" / ");
}
var UI_SKIN_PATTERN = /\b(One UI|HyperOS|MIUI|MagicOS|Magic UI|XOS|HiOS|itel OS|ColorOS|OxygenOS|Realme UI|Funtouch(?: OS)?|OriginOS|Nothing OS|MyUX|My UI|Hello UI|EMUI|HarmonyOS NEXT|Flyme(?: OS| AIOS)?|ZUI|MyOS|Nebula AIOS|RedMagic OS|ROG UI|ZenUI|JoyUI|AQUOS|Xperia UI)\s*(?:[\d.]+(?:\s*(?:Go|Lite|Mini|Pro|Core))?)?/gi;
function sanitizeOs(rawOs, brandSlug) {
  let cleaned = cleanText(rawOs);
  if (!cleaned) {
    return brandSlug === "apple" ? "iOS" : "";
  }
  const isApple = brandSlug === "apple" || /\b(iPadOS|iOS)\s*[\d.]+/i.test(cleaned) && !/\bAndroid\s*[\d.]+/i.test(cleaned);
  const isHarmony = /\bHarmonyOS\b/i.test(cleaned) && !/\bAndroid\s*[\d.]+/i.test(cleaned);
  if (isApple) {
    cleaned = cleaned.replace(/\bAndroid\b/gi, "").replace(/\s+/g, " ").trim();
  } else if (isHarmony) {
    cleaned = cleaned.replace(/\b(Android|iPadOS|iOS)\b/gi, "").replace(/\s+/g, " ").trim();
  } else if (/\bAndroid\b/i.test(cleaned)) {
    cleaned = cleaned.replace(/\b(iPadOS|iOS)\b/gi, "").replace(/\s+/g, " ").trim();
  }
  cleaned = cleaned.replace(/,\s*,+/g, ", ").replace(/^\s*[,;]+\s*/, "").trim();
  const primaryFamilyRe = isApple ? /\b(iPadOS|iOS)\s*([\d.]+(?:\s*\(Go edition\))?)/i : isHarmony ? /\b(HarmonyOS(?:\s*NEXT)?)\s*([\d.]+)/i : /\b(Android)\s*([\d.]+(?:\s*\(Go edition\))?)/i;
  const primaryMatch = cleaned.match(primaryFamilyRe);
  if (!primaryMatch) {
    return cleaned;
  }
  const familyName = primaryMatch[1];
  const initialVersion = `${familyName} ${cleanText(primaryMatch[2])}`;
  let targetVersion = "";
  const upgradeTargetMatch = cleaned.match(
    /\b(?:upgradable|planned upgrade)\s+to\s+(?:(Android|iPadOS|iOS|HarmonyOS(?:\s*NEXT)?)\s*)?([\d.]+)/i
  );
  if (upgradeTargetMatch) {
    const targetFamily = upgradeTargetMatch[1] || familyName;
    targetVersion = `${targetFamily} ${cleanText(upgradeTargetMatch[2])}`;
  }
  const policyMatch = cleaned.match(
    /\bup\s+to\s+\d+\s+(?:major\s+)?(?:Android|OS|iOS|iPadOS|HarmonyOS)?\s*(?:upgrades?|updates?)(?:\s*\([^)]*\))?/i
  );
  const upgradePolicy = policyMatch ? cleanText(policyMatch[0]) : "";
  const skins = [...cleaned.matchAll(UI_SKIN_PATTERN)].map((m) => cleanText(m[0])).filter((s) => s.toLowerCase() !== familyName.toLowerCase()).filter((s) => !/^harmonyos\b/i.test(s) || !isHarmony);
  const uniqueSkins = [...new Set(skins)];
  const versionRange = targetVersion && targetVersion.toLowerCase() !== initialVersion.toLowerCase() ? `${initialVersion} \u2192 ${targetVersion}` : initialVersion;
  const skinPart = uniqueSkins.length > 0 ? ` (${uniqueSkins.join(", ")})` : "";
  const policyPart = upgradePolicy ? ` \u2022 ${upgradePolicy}` : "";
  return `${versionRange}${skinPart}${policyPart}`.trim();
}
function parseChipsetDetails(chipset) {
  const codeMatch = chipset.match(
    /\b(SM\d{4}[A-Z0-9-]*|MT\d{4}[A-Z0-9]*|S5E\d{4}|K\d{4}|T\d{3,4}|SC\d{4}[A-Z0-9]*|SDM\d{3}|QM\d{4})\b/i
  );
  const nmMatch = chipset.match(/\b(\d+(?:\.\d+)?\s*nm)\b/i);
  return {
    chipsetCode: codeMatch ? codeMatch[1].toUpperCase() : "",
    processNm: nmMatch ? nmMatch[1].toLowerCase().replace(/\s+/, " ") : ""
  };
}
function inferCpuIsa(chipset, cpu) {
  const text = `${chipset} ${cpu}`.toLowerCase();
  if (/(a17|a18|a19|a20|snapdragon 8 elite|snapdragon 8 gen [2345]|dimensity 9[2345]00|exynos 2[45]00|tensor g[45])/.test(text)) {
    return "ARMv9.2-A (64-bit)";
  }
  if (/(snapdragon 8 gen 1|dimensity 9000|dimensity 8\d{3}|exynos 2200|tensor g[123]|cortex-x[1-4]|cortex-a71[05]|cortex-a72[05])/.test(text)) {
    return "ARMv9-A (64-bit)";
  }
  if (/(octa-core|hexa-core|deca-core|cortex-a\d{2}|kryo|oryon|apple)/.test(text)) {
    return "ARMv8-A (64-bit)";
  }
  return "";
}
function parseAntutuScore(fullPageText) {
  const match = fullPageText.match(/AnTuTu:\s*([\d,]+)(?:\s*\(v\d+\))?/i);
  if (!match) return 0;
  const parsed = Number.parseInt(match[1].replace(/,/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}
function parseMemoryDetails(internalMemory, memoryOther) {
  const combined = `${internalMemory} ${memoryOther}`;
  const variants = internalMemory.split(",").map((p) => cleanText(p)).filter((p) => /\d+\s*(GB|TB)/i.test(p) && !/^(UFS|NVMe|eMMC)/i.test(p));
  const ramSet = /* @__PURE__ */ new Set();
  for (const m of internalMemory.matchAll(/\b(\d{1,2})\s*GB\s*RAM\b/gi)) {
    ramSet.add(Number.parseInt(m[1], 10));
  }
  const ramOptions = [...ramSet].sort((a, b) => a - b).map((n) => `${n}GB`);
  const maxRamGb = ramSet.size > 0 ? Math.max(...ramSet) : 0;
  const storageSet = /* @__PURE__ */ new Set();
  for (const v of variants) {
    const sm = v.match(/\b(\d{2,4}\s*GB|\d\s*TB)\b(?!\s*RAM)/i);
    if (sm) storageSet.add(cleanText(sm[1]).replace(/\s+/g, ""));
  }
  const storageMatch = combined.match(/\b(NVMe|UFS\s*\d(?:\.\d)?|eMMC\s*\d(?:\.\d)?)\b/i);
  const ramTypeMatch = combined.match(/\b(LPDDR\d+[A-Z]?)\b/i);
  let inferredRamType = ramTypeMatch ? ramTypeMatch[1].toUpperCase() : "";
  if (!inferredRamType && storageMatch) {
    const st = storageMatch[1].toUpperCase();
    if (st.includes("UFS 4")) inferredRamType = "LPDDR5X";
    else if (st.includes("UFS 3.1")) inferredRamType = "LPDDR5";
    else if (st.includes("UFS 2.2")) inferredRamType = "LPDDR4X";
  }
  return {
    variants,
    ramOptions,
    storageOptions: [...storageSet],
    maxRamGb,
    storageType: storageMatch ? cleanText(storageMatch[1]) : "",
    ramType: inferredRamType
  };
}
function parseCameraLenses(rawCameraLines) {
  const lenses = [];
  for (const line of rawCameraLines) {
    const cleaned = cleanText(line);
    if (!cleaned || cleaned.toLowerCase() === "no") continue;
    const mp = parseFirstInt(cleaned, /\b(\d{1,3})\s*MP\b/i);
    const apertureMatch = cleaned.match(/\bf\/\d+(?:\.\d+)?\b/i);
    const focalMatch = cleaned.match(/\b(\d{1,3}\s*mm)\b/i);
    const sensorMatch = cleaned.match(/\b(1\/\d+(?:\.\d+)?"?)\b/);
    const ois = /\bOIS\b/i.test(cleaned);
    let lensType = "wide";
    if (/periscope/i.test(cleaned)) lensType = "periscope telephoto";
    else if (/telephoto/i.test(cleaned)) lensType = "telephoto";
    else if (/ultrawide|ultra-wide/i.test(cleaned)) lensType = "ultrawide";
    else if (/macro/i.test(cleaned)) lensType = "macro";
    else if (/depth/i.test(cleaned)) lensType = "depth";
    else if (/tof|sl\s*3d|lidar/i.test(cleaned)) lensType = "3d / depth";
    lenses.push({
      label: `C\xE1mara ${lenses.length + 1}`,
      raw: cleaned,
      megapixels: mp,
      aperture: apertureMatch ? apertureMatch[0].toLowerCase() : "",
      focal_length_mm: focalMatch ? focalMatch[1].replace(/\s+/g, "") : "",
      sensor_size: sensorMatch ? sensorMatch[1] : "",
      ois,
      lens_type: lensType
    });
  }
  return lenses;
}
function parsePrimaryMp(cameraText) {
  const matches = [...cameraText.matchAll(/\b(\d{1,3})\s*MP\b/gi)];
  if (matches.length === 0) return 0;
  return Number.parseInt(matches[0][1], 10);
}
function parseVideoFeatures(rearVideo, frontVideo) {
  const combined = `${rearVideo}, ${frontVideo}`;
  const tokens = [
    /\bHDR10\+?\b/gi,
    /\bDolby Vision(?:\s*HDR)?\b/gi,
    /\bProRes\b/gi,
    /\bSpatial Video\b/gi,
    /\bgyro-EIS\b/gi,
    /\bEIS\b/gi,
    /\bOIS\b/gi,
    /\b10-bit(?:\s*rec\.\s*2020)?\b/gi,
    /\bLog\b/g,
    /\bHLG\b/gi
  ];
  const found = /* @__PURE__ */ new Set();
  for (const re of tokens) {
    const matches = combined.match(re);
    if (matches) {
      for (const m of matches) found.add(cleanText(m));
    }
  }
  return [...found].join(", ");
}
function parseAudioCodecs(loudspeaker, soundOther, bluetooth) {
  const combined = `${loudspeaker} ${soundOther} ${bluetooth}`;
  const hits = combined.match(
    /\b(Dolby Atmos|Hi-Res(?:\s+wireless)?\s+audio|aptX(?:\s+(?:HD|Adaptive|Lossless))?|LDAC|LHDC|Snapdragon Sound|AKG|Harman Kardon|Spatial Audio|24-bit\/192kHz|32-bit\/384kHz)\b/gi
  );
  if (!hits) return "";
  return [...new Set(hits.map((h) => cleanText(h)))].join(", ");
}
function parseFingerprint(sensors) {
  const match = sensors.match(/Fingerprint\s*\(([^)]+)\)/i);
  if (match) return `Fingerprint (${cleanText(match[1])})`;
  if (/face\s*id/i.test(sensors)) return "No (Face ID)";
  if (/fingerprint/i.test(sensors)) return "Fingerprint";
  return "";
}
function parseBatteryType(batDesc) {
  const match = batDesc.match(/\b(Si\/C(?:\s*Li-Ion)?|Si-C(?:\s*Li-Ion)?|Li-Po|Li-Ion)\b/i);
  return match ? cleanText(match[1]) : "";
}
function parseWiredChargingText(chargingText) {
  const parts = chargingText.split(",").map((p) => cleanText(p)).filter((p) => /\bwired\b|\bPD\d?\b|\bQC\d?\b|\bPPS\b/i.test(p) && !/reverse/i.test(p));
  return parts.join(", ");
}
function parseWirelessChargingText(chargingText) {
  const parts = chargingText.split(",").map((p) => cleanText(p)).filter((p) => /\b(wireless|MagSafe|Qi2?)\b/i.test(p) && !/reverse/i.test(p));
  return parts.join(", ");
}
function parseWiredChargingW(chargingText) {
  const match = chargingText.match(/(\d{1,3}(?:\.\d+)?)\s*W\s*wired/i);
  if (match) return Math.round(Number.parseFloat(match[1]));
  const fallback = chargingText.match(/\b(\d{1,3})\s*W\b/i);
  return fallback ? Number.parseInt(fallback[1], 10) : 0;
}
function parseWirelessChargingW(chargingText) {
  const match = chargingText.match(/(\d{1,3}(?:\.\d+)?)\s*W\s*(?:wireless|MagSafe|Qi2?)/i);
  return match ? Math.round(Number.parseFloat(match[1])) : 0;
}
function parseReverseCharging(chargingText) {
  const wired = chargingText.match(/(\d{1,2}(?:\.\d+)?W\s*reverse\s*wired)/i);
  const wireless = chargingText.match(/(\d{1,2}(?:\.\d+)?W\s*reverse\s*wireless)/i);
  const parts = [wired?.[1], wireless?.[1]].filter(Boolean).map((s) => cleanText(s));
  if (parts.length > 0) return parts.join(", ");
  if (/reverse\s+wireless/i.test(chargingText)) return "Reverse wireless";
  if (/reverse\s+wired/i.test(chargingText)) return "Reverse wired";
  return "No";
}
function parseSpecialFeatures(sensors, bodyOther, featuresOther) {
  const combined = `${sensors} ${bodyOther} ${featuresOther}`;
  const flags = [
    [/\bUWB|Ultra\s*Wideband\b/i, "Ultra Wideband (UWB)"],
    [/\bEmergency\s*SOS|satellite\b/i, "Satellite / Emergency SOS"],
    [/\bSamsung\s*DeX|Wireless\s*DeX\b/i, "Samsung DeX"],
    [/\bS\s*Pen|Stylus\b/i, "Stylus support"],
    [/\bCircle to Search\b/i, "Circle to Search"],
    [/\bAction\s*button\b/i, "Action Button"],
    [/\bCamera\s*Control\b/i, "Camera Control"],
    [/\bBarometer\b/i, "Barometer"],
    [/\bThermometer|temperature\b/i, "Temperature sensor"],
    [/\bIR\b|infrared/i, "Infrared blaster"]
  ];
  return flags.filter(([re]) => re.test(combined)).map(([, label]) => label);
}
function parseYesNo(text) {
  const lower = text.trim().toLowerCase();
  if (!lower || lower === "no" || lower.startsWith("no,")) return false;
  return lower.startsWith("yes") || lower.includes("stereo") || lower.length > 0;
}
function computePerformanceScore(input) {
  const chip = input.chipset.toLowerCase();
  let score = 620;
  if (/(snapdragon 8 elite|a19 pro|a20 pro|dimensity 9500|dimensity 9400|m4|m5)/.test(chip)) {
    score = 945;
  } else if (/(a18 pro|snapdragon 8 gen 3|snapdragon 8 gen 5|dimensity 9300|exynos 2500|tensor g5)/.test(chip)) {
    score = 900;
  } else if (/(a18|a17 pro|snapdragon 8 gen 2|snapdragon 8s gen|dimensity 9200|exynos 2400|tensor g4|kirin 9020|kirin 9010)/.test(chip)) {
    score = 845;
  } else if (/(a16|snapdragon 8\+? gen 1|dimensity 9000|dimensity 83\d\d|dimensity 84\d\d|tensor g3|exynos 2200|kirin 9000)/.test(chip)) {
    score = 785;
  } else if (/(snapdragon 7\+? gen 3|snapdragon 7s gen 3|dimensity 8200|dimensity 73\d\d|exynos 1480|exynos 1580|tensor g2)/.test(chip)) {
    score = 720;
  } else if (/(snapdragon 7|dimensity 7\d\d\d|dimensity 6\d\d\d|exynos 1380|snapdragon 6 gen)/.test(chip)) {
    score = 650;
  } else if (/(helio g99|helio g100|unisoc|snapdragon 4|dimensity 6020)/.test(chip)) {
    score = 540;
  } else if (/(helio g8|helio g3|helio a|snapdragon 680|snapdragon 685)/.test(chip)) {
    score = 480;
  } else if (/(spreadtrum|unisoc sc|helio p|helio g2)/.test(chip)) {
    score = 420;
  }
  if (input.maxRamGb >= 16) score += 20;
  else if (input.maxRamGb >= 12) score += 12;
  else if (input.maxRamGb >= 8) score += 5;
  if (input.refreshRateHz >= 144) score += 12;
  else if (input.refreshRateHz >= 120) score += 8;
  else if (input.refreshRateHz >= 90) score += 3;
  const currentYear = (/* @__PURE__ */ new Date()).getUTCFullYear();
  if (input.releaseYear >= currentYear) score += 10;
  else if (input.releaseYear <= currentYear - 4) score -= 35;
  return Math.max(350, Math.min(990, Math.round(score)));
}
var BOX_CONTENTS_UNSPECIFIED = "Not specified by manufacturer";
function normalizeBoxItemsFromText(raw, isProse = false) {
  const text = cleanText(raw);
  if (!text) return [];
  const looksLikeProse = isProse || /[.!?]\s+/.test(text) || /\b(arrives|contains|comes\s+with|ships\s+with|you\s+get|inside\s+the\s+box|in\s+the\s+box|without\s+a)\b/i.test(
    text
  );
  if (!looksLikeProse && text.includes(",")) {
    const items = text.split(/,|;|\band\b/i).map((s) => s.replace(/^(a|an|the)\s+/i, "").replace(/[.]+$/, "").trim()).filter((s) => s.length >= 2 && s.length <= 60);
    if (items.length > 0) return [...new Set(items)];
  }
  const patterns = [
    [/\b(\d{1,3}\s?W\s+(?:fast\s+|power\s+|wall\s+)?(?:charger|adapter))\b/i, (m) => cleanText(m[1])],
    [/\b((?:power|wall|charging)\s+adapter)\b/i, () => "Power adapter"],
    [/\b((?:fast\s+)?charger)\b/i, () => "Charger"],
    [/\b(USB(?:-C|\s+Type-C)(?:\s+to\s+USB(?:-C|-A))?\s+cable)\b/i, () => "USB-C cable"],
    [/\b(Lightning\s+cable)\b/i, () => "Lightning cable"],
    [/\b(micro-?USB\s+cable)\b/i, () => "microUSB cable"],
    [/\b(charging\s+cable|data\s+cable|cable)\b/i, () => "USB cable"],
    [/\b(SIM(?:\s+card)?\s+(?:eject(?:ion|or)?\s+)?(?:tool|pin)|eject\s+pin)\b/i, () => "SIM ejection tool"],
    [/\b((?:clear|transparent)(?:\s+(?:protective|silicone|TPU))?\s+case)\b/i, () => "Clear protective case"],
    [/\b((?:protective|silicone|TPU)\s+case|bumper\s+case|case|cover)\b/i, () => "Protective case"],
    [/\b(screen\s+protector)\b/i, () => "Screen protector"],
    [/\b(S\s?Pen|stylus)\b/i, (m) => /s\s?pen/i.test(m[1]) ? "S Pen" : "Stylus"],
    [/\b(earphones|earbuds|headphones|headset)\b/i, () => "Earphones"],
    [/\b(quick\s+start\s+guide|user\s+manual|documentation|manuals|paperwork)\b/i, () => "Documentation"],
    [/\b(OTG\s+adapter|USB\s+adapter|3\.5mm\s+adapter)\b/i, (m) => cleanText(m[1])]
  ];
  const found = [];
  const positiveText = text.replace(/\b(no|without|missing|lacks?|not\s+included|doesn'?t\s+include|does\s+not\s+include|omits?)\s+(?:a\s+|an\s+|the\s+)?(?:\d{1,3}\s?W\s+)?(?:charger|power\s+adapter|wall\s+adapter|earphones|headphones|case|cable)\b[^.;,]*/gi, "");
  for (const [re, format] of patterns) {
    const match = positiveText.match(re);
    if (match) {
      const label = format(match);
      if (label === "USB cable" && found.some((f) => /cable/i.test(f))) continue;
      if (label === "Charger" && found.some((f) => /charger|adapter/i.test(f))) continue;
      if (label === "Power adapter" && found.some((f) => /charger|adapter/i.test(f))) continue;
      if (label === "Protective case" && found.includes("Clear protective case")) continue;
      if (!found.includes(label)) found.push(label);
    }
  }
  return found;
}
function extractReviewPath(specHtml) {
  const $ = loadHtml(specHtml);
  const href = cleanText(
    $('li.article-info-meta-link-review a, .article-info-meta a[href*="-review-"]').first().attr("href")
  );
  return href ? href.replace(/^\/+/, "") : null;
}
function parseBoxContentsFromReviewHtml(reviewHtml) {
  const $ = loadHtml(reviewHtml);
  const candidateParagraphs = [];
  $("#review-body h2, #review-body h3").each((_, el) => {
    const heading = cleanText($(el).text()).toLowerCase();
    if (/unbox|in the box|box content|retail box|package contents/.test(heading)) {
      let next = $(el).next();
      let hops = 0;
      while (next.length > 0 && hops < 4 && !/^h[1-3]$/i.test(next.get(0)?.tagName ?? "")) {
        if (next.get(0)?.tagName?.toLowerCase() === "p" || next.get(0)?.tagName?.toLowerCase() === "ul") {
          candidateParagraphs.push(cleanText(next.text()));
        }
        next = next.next();
        hops++;
      }
    }
  });
  if (candidateParagraphs.length === 0) {
    $("#review-body p").each((_, el) => {
      const txt = cleanText($(el).text());
      if (/\b(in the box|retail box|arrives in|box contains|comes with|ships with)\b/i.test(txt) && txt.length < 700) {
        candidateParagraphs.push(txt);
      }
    });
  }
  const items = [];
  for (const para of candidateParagraphs) {
    for (const item of normalizeBoxItemsFromText(para, true)) {
      if (!items.includes(item)) items.push(item);
    }
  }
  return items;
}
function formatDisplayModelTitle(brandName, modelName) {
  const cleanBrand = cleanText(brandName);
  const cleanModel = cleanText(modelName);
  if (!cleanModel) return cleanBrand;
  if (!cleanBrand) return cleanModel;
  const escaped = cleanBrand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`^${escaped}(?:\\s|$|[-\u2013])`, "i").test(cleanModel)) {
    return cleanModel;
  }
  return `${cleanBrand} ${cleanModel}`;
}
function parseTargetMonthYear(device) {
  const candidates = [
    extractActualReleasedClause(device.specs?.summary?.status_raw ?? ""),
    device.released_date ?? device.specs?.summary?.released_date ?? "",
    device.announced_date || device.specs?.summary?.announced_date || "",
    device.releaseDate ?? ""
  ];
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && isValidReleaseYear(parsed.year)) {
      return { year: parsed.year, month: parsed.month };
    }
  }
  return null;
}
function extractLinkedNewsArticleCandidate(specHtml, targetYear, targetMonthZeroIdx) {
  const $ = loadHtml(specHtml);
  const pad2 = (n) => String(n).padStart(2, "0");
  const candidates = [];
  $('a[href*="-news-"]').each((_, el) => {
    const $a = $(el);
    if ($a.closest(".upost, #all-opinions, .user-thread, header, footer").length > 0) return;
    const href = cleanText($a.attr("href"));
    if (!href || !/-news-\d+\.php(?:[?#]|$)/i.test(href)) return;
    if (/rss-news-reviews|how_we_test|battery_life_test|glossary/i.test(href)) return;
    const $container = $a.closest(".news-item, li, .related-news, .module-news, div");
    const inlineText = cleanText($container.text());
    const text = cleanText($a.text());
    const combined = `${href} ${text}`;
    const parsedInline = parseDateComponents(inlineText);
    if (parsedInline && parsedInline.hasMonth && parsedInline.hasDay && parsedInline.year === targetYear && parsedInline.month === targetMonthZeroIdx) {
      candidates.push({ href, score: 100, inlineText });
      return;
    }
    let score = 0;
    if (/\b(announce|announced|launch|launched|official|release|released|unveil|debut|goes?\s+official|arrives?)\b/i.test(combined)) {
      score += 10;
    }
    if ($a.closest(".related-news, #news-list, .module-news").length > 0) {
      score += 5;
    }
    candidates.push({ href: href.replace(/^\/+/, ""), score, inlineText });
  });
  if (candidates.length === 0) return {};
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  const parsedBestInline = parseDateComponents(best.inlineText);
  if (parsedBestInline && parsedBestInline.hasMonth && parsedBestInline.hasDay && parsedBestInline.year === targetYear && parsedBestInline.month === targetMonthZeroIdx) {
    return {
      exactDateDDMMYYYY: `${pad2(parsedBestInline.day)}/${pad2(parsedBestInline.month + 1)}/${parsedBestInline.year}`
    };
  }
  return { articlePath: best.href };
}
function extractSameMonthDayFromArticleHtml(articleHtml, targetYear, targetMonthZeroIdx) {
  const $ = loadHtml(articleHtml);
  const pad2 = (n) => String(n).padStart(2, "0");
  const rawDates = [];
  const ldDate = articleHtml.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1];
  if (ldDate) rawDates.push(ldDate);
  const metaPub = $('meta[property="article:published_time"]').first().attr("content");
  if (metaPub) rawDates.push(metaPub);
  $(".article-info-meta .meta-item-time, span.dtreviewed, .article-info time").each((_, el) => {
    const $el = $(el);
    if ($el.closest(".upost, #all-opinions, .user-thread").length > 0) return;
    const txt = cleanText($el.attr("datetime") || $el.text());
    if (txt) rawDates.push(txt);
  });
  for (const raw of rawDates) {
    const parsed = parseDateComponents(raw);
    if (parsed && parsed.hasMonth && parsed.hasDay && parsed.year === targetYear && parsed.month === targetMonthZeroIdx) {
      return `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year}`;
    }
  }
  return null;
}
function parseDeviceDetailHtml(html, slug, options) {
  const $ = loadHtml(html);
  const rawTitle = cleanText($("h1.specs-phone-name-title").first().text());
  if (!rawTitle) return null;
  const brand = options?.allowDynamicBrand === false ? resolveSupportedBrand(rawTitle, options?.hintBrandSlug) : resolveBrandOrDynamic(rawTitle, options?.hintBrandSlug);
  if (!brand) return null;
  const modelName = normalizeModelName(rawTitle, brand);
  const $photoImg = $(".specs-photo-main img").first();
  const rawPhotoSrc = pickBestSrcsetUrl($photoImg.attr("srcset")) || cleanText($photoImg.attr("data-src")) || cleanText($photoImg.attr("src")) || cleanText($('meta[property="og:image"]').first().attr("content"));
  const imageUrl = normalizeHighResImageUrl(rawPhotoSrc);
  const pageText = cleanText($("#specs-list").text());
  const specByAttr = /* @__PURE__ */ new Map();
  const specLinesByAttr = /* @__PURE__ */ new Map();
  const specByLabel = /* @__PURE__ */ new Map();
  $("#specs-list table tr").each((_, row) => {
    const $row = $(row);
    const label = cleanText($row.find("td.ttl").first().text()).toLowerCase();
    const $nfo = $row.find("td.nfo").first();
    if ($nfo.length === 0) return;
    const rawHtml = $nfo.html() ?? "";
    const lines = rawHtml.split(/<br\s*\/?>/gi).map((fragment) => cleanText(loadHtml(`<div>${fragment}</div>`)("div").text())).filter(Boolean);
    const valueText = lines.join(", ");
    const dataSpec = cleanText($nfo.attr("data-spec")).toLowerCase();
    if (dataSpec && !specByAttr.has(dataSpec)) {
      specByAttr.set(dataSpec, valueText);
      specLinesByAttr.set(dataSpec, lines);
    }
    if (label && !specByLabel.has(label)) {
      specByLabel.set(label, valueText);
    }
  });
  const getSpec = (attrs, labels = []) => {
    for (const a of attrs) {
      const val = specByAttr.get(a);
      if (val) return val;
    }
    for (const l of labels) {
      const val = specByLabel.get(l);
      if (val) return val;
    }
    return "";
  };
  const getLines = (attr) => specLinesByAttr.get(attr) ?? [];
  const yearText = getSpec(["year"], ["announced"]);
  const statusText = getSpec(["status"], ["status"]);
  const releaseYear = parseReleaseYear(yearText, statusText);
  const announcedDate = parseAnnouncedDate(yearText);
  const releasedDate = parseReleasedDate(statusText);
  const status = parseDeviceStatus(statusText);
  const bands2G = getSpec(["net2g"], ["2g bands"]);
  const bands3G = getSpec(["net3g"], ["3g bands"]);
  const bands4G = getSpec(["net4g"], ["4g bands"]);
  const bands5G = getSpec(["net5g"], ["5g bands"]) || "No";
  const dimensions = getSpec(["dimensions"], ["dimensions"]);
  const { lengthMm, widthMm, thicknessMm } = parseDimensionsMm(dimensions);
  const weightText = getSpec(["weight"], ["weight"]);
  const weightGrams = parseFirstInt(weightText, /(\d{2,4})\s*g\b/i);
  const buildMaterials = getSpec(["build"], ["build"]);
  const bodyOther = getSpec(["bodyother"]);
  const ipRating = parseIpRating(bodyOther, buildMaterials);
  const simType = getSpec(["sim"], ["sim"]);
  const displayType = getSpec(["displaytype"], ["type"]);
  const displaySizeText = getSpec(["displaysize"], ["size"]);
  const displaySizeInches = parseFirstFloat(displaySizeText, /(\d+(?:\.\d+)?)\s*inches?/i);
  const displayResText = getSpec(["displayresolution"], ["resolution"]);
  const displayPpi = parseFirstInt(displayResText, /~?(\d{2,4})\s*ppi/i);
  const resolutionMatch = displayResText.match(/(\d{3,4}\s*x\s*\d{3,4}\s*pixels?)/i);
  const displayResolution = resolutionMatch ? cleanText(resolutionMatch[1]) : displayResText;
  const refreshRateHz = parseRefreshRate(displayType);
  const peakBrightnessNits = parsePeakBrightness(displayType);
  const displayProtection = getSpec(["displayprotection"], ["protection"]);
  const displayFeatures = parseDisplayFeatures(displayType);
  const rawOs = getSpec(["os"], ["os"]);
  const osAndUi = sanitizeOs(rawOs, brand.slug);
  const chipset = getSpec(["chipset"], ["chipset"]);
  const { chipsetCode, processNm } = parseChipsetDetails(chipset);
  const cpuArchitecture = getSpec(["cpu"], ["cpu"]);
  const cpuIsa = inferCpuIsa(chipset, cpuArchitecture);
  const gpu = getSpec(["gpu"], ["gpu"]);
  const antutuScore = parseAntutuScore(pageText);
  const cardSlot = getSpec(["memoryslot"], ["card slot"]) || "No";
  const memoryVariants = getSpec(["internalmemory"], ["internal"]);
  const memoryOther = getSpec(["memoryother"]);
  const memDetails = parseMemoryDetails(memoryVariants, memoryOther);
  const rearCameraLines = getLines("cam1modules");
  const mainCameras = getSpec(["cam1modules"], ["single", "dual", "triple", "quad", "penta"]);
  const rearLenses = parseCameraLenses(rearCameraLines.length ? rearCameraLines : [mainCameras]);
  const rearFeatures = getSpec(["cam1features"], ["features"]);
  const mainCameraMp = parsePrimaryMp(mainCameras);
  const mainVideo = getSpec(["cam1video"], ["video"]);
  const frontCameraLines = getLines("cam2modules");
  const selfieCamera = getSpec(["cam2modules"]);
  const frontLenses = parseCameraLenses(frontCameraLines.length ? frontCameraLines : [selfieCamera]);
  const frontFeatures = getSpec(["cam2features"]);
  const selfieCameraMp = parsePrimaryMp(selfieCamera);
  const selfieVideo = getSpec(["cam2video"]);
  const videoFeatures = parseVideoFeatures(mainVideo, selfieVideo);
  const loudspeaker = getSpec(["loudspeaker"], ["loudspeaker"]);
  const audioJack = getSpec(["audiojack"], ["3.5mm jack"]);
  const stereoSpeakers = /stereo/i.test(loudspeaker);
  const headphoneJack = audioJack.toLowerCase().startsWith("yes");
  const wifi = getSpec(["wlan"], ["wlan"]);
  const bluetooth = getSpec(["bluetooth"], ["bluetooth"]);
  const gps = getSpec(["gps"], ["positioning"]);
  const nfcText = getSpec(["nfc"], ["nfc"]);
  const nfc = nfcText ? !/^no\b/i.test(nfcText) : false;
  const irText = getSpec(["infrared"], ["infrared port"]);
  const infrared = irText ? parseYesNo(irText) : false;
  const usb = getSpec(["usb"], ["usb"]);
  const audioCodecs = parseAudioCodecs(loudspeaker, bodyOther, bluetooth);
  const sensors = getSpec(["sensors"], ["sensors"]);
  const fingerprint = parseFingerprint(sensors);
  const featuresOther = getSpec(["featuresother"]);
  const specialFeatures = parseSpecialFeatures(sensors, bodyOther, featuresOther);
  const batteryDesc = getSpec(["batdescription1"], ["type"]);
  const batteryMah = parseFirstInt(batteryDesc, /(\d{3,5})\s*mAh/i);
  const batteryType = parseBatteryType(batteryDesc);
  const chargingText = getSpec(["charging"], ["charging"]);
  const wiredChargingW = parseWiredChargingW(chargingText);
  const wirelessChargingW = parseWirelessChargingW(chargingText);
  const reverseCharging = parseReverseCharging(chargingText);
  const rawBoxContents = getSpec(
    ["boxcontents"],
    ["in the box", "box contents", "contenido de la caja", "retail box", "included accessories"]
  );
  const boxContentsItems = normalizeBoxItemsFromText(rawBoxContents);
  const boxContents = boxContentsItems.length > 0 ? boxContentsItems.join(", ") : rawBoxContents || BOX_CONTENTS_UNSPECIFIED;
  const normalizedBoxContentsArray = normalizeBoxContentsArray(
    void 0,
    boxContentsItems,
    boxContents
  );
  const { timestampMs: releaseTimestampMs } = parseExactReleaseTimestamp(
    announcedDate,
    releasedDate,
    statusText
  );
  const deviceType = options?.deviceType ?? (displaySizeInches >= 8.2 && !/\b(fold\d*|flip\d*|razr\d*|mate\s*x\d*|magic\s*v\d*|find\s*n\d*|open|duo\d*|tri\d*|phantom\s*v)\b/i.test(
    rawTitle
  ) ? "tablet" : detectDeviceType(rawTitle));
  const currentYear = (/* @__PURE__ */ new Date()).getUTCFullYear();
  const isLatest = options?.isLatest ?? releaseYear >= currentYear - 1;
  const performanceScore = computePerformanceScore({
    chipset,
    maxRamGb: memDetails.maxRamGb,
    refreshRateHz,
    releaseYear
  });
  const displayTitle = formatDisplayModelTitle(brand.name, modelName);
  const summaryOverview = [
    displayTitle,
    deviceType === "tablet" ? "Tablet" : "Smartphone",
    displaySizeInches > 0 ? `${displaySizeInches}"` : "",
    chipset || "",
    batteryMah > 0 ? `${batteryMah} mAh` : "",
    osAndUi || ""
  ].filter(Boolean).join(" \u2022 ");
  const specs = {
    summary: {
      overview: summaryOverview,
      announced_date: announcedDate,
      released_date: releasedDate,
      status,
      status_raw: statusText
    },
    body: {
      dimensions,
      length_mm: lengthMm,
      width_mm: widthMm,
      thickness_mm: thicknessMm,
      weight_grams: weightGrams,
      build_materials: buildMaterials,
      ip_rating: ipRating,
      sim_type: simType
    },
    display: {
      panel_type: displayType,
      size_inches: displaySizeInches,
      resolution: displayResolution,
      ppi: displayPpi,
      refresh_rate_hz: refreshRateHz,
      peak_brightness_nits: peakBrightnessNits,
      protection: displayProtection,
      features: displayFeatures
    },
    system: {
      model: displayTitle,
      chipset,
      chipset_code: chipsetCode,
      process_nm: processNm,
      cpu_cores_and_clocks: cpuArchitecture,
      cpu_isa: cpuIsa,
      gpu,
      os_clean: osAndUi,
      antutu_score: antutuScore
    },
    memory: {
      variants: memDetails.variants,
      ram_options: memDetails.ramOptions,
      storage_options: memDetails.storageOptions,
      storage_type: memDetails.storageType,
      ram_type: memDetails.ramType,
      card_slot: cardSlot
    },
    cameras: {
      rear: rearLenses,
      rear_features: rearFeatures,
      front: frontLenses,
      front_features: frontFeatures
    },
    video: {
      rear_resolutions: mainVideo,
      front_resolutions: selfieVideo,
      features: videoFeatures
    },
    audio_and_network: {
      speakers: loudspeaker,
      codecs: audioCodecs,
      headphone_jack: headphoneJack,
      bands_5g: bands5G,
      bands_4g: bands4G,
      bands_3g: bands3G,
      bands_2g: bands2G,
      wifi,
      bluetooth,
      gps,
      nfc,
      infrared
    },
    battery: {
      capacity_mah: batteryMah,
      battery_type: batteryType,
      wired_charging: parseWiredChargingText(chargingText),
      wireless_charging: parseWirelessChargingText(chargingText),
      reverse_charging: reverseCharging,
      usb_port: usb,
      adapter_power_w: wiredChargingW
    },
    extras: {
      sensors,
      fingerprint,
      special_features: specialFeatures,
      box_contents: boxContents,
      box_contents_items: boxContentsItems
    }
  };
  return {
    slug,
    brand_slug: brand.slug,
    brand_name: brand.name,
    model_name: modelName,
    deviceType,
    release_year: releaseYear,
    announced_date: announcedDate,
    released_date: releasedDate,
    release_timestamp_ms: releaseTimestampMs,
    releaseDate: formatReleaseDateDDMMYYYY(announcedDate, releasedDate, statusText, releaseYear),
    boxContents: normalizedBoxContentsArray,
    status,
    is_latest: isLatest,
    image_url: imageUrl,
    imageUrl,
    accent_hex: brand.accentHex,
    camera_style: brand.cameraStyle,
    performance_score: performanceScore,
    bands_2g: bands2G,
    bands_3g: bands3G,
    bands_4g: bands4G,
    bands_5g: bands5G,
    wifi,
    bluetooth,
    nfc,
    gps,
    usb,
    infrared,
    dimensions,
    weight_grams: weightGrams,
    build_materials: buildMaterials,
    ip_rating: ipRating,
    sim_type: simType,
    display_type: displayType,
    display_size_inches: displaySizeInches,
    display_resolution: displayResolution,
    display_ppi: displayPpi,
    refresh_rate_hz: refreshRateHz,
    peak_brightness_nits: peakBrightnessNits,
    display_protection: displayProtection,
    os_and_ui: osAndUi,
    chipset,
    cpu_architecture: cpuArchitecture,
    gpu,
    card_slot: cardSlot,
    memory_variants: memoryVariants,
    max_ram_gb: memDetails.maxRamGb,
    storage_type: memDetails.storageType,
    main_cameras: mainCameras,
    main_camera_mp: mainCameraMp,
    main_video: mainVideo,
    selfie_camera: selfieCamera,
    selfie_camera_mp: selfieCameraMp,
    selfie_video: selfieVideo,
    stereo_speakers: stereoSpeakers,
    headphone_jack: headphoneJack,
    fingerprint,
    sensors,
    battery_mah: batteryMah,
    battery_type: batteryType,
    wired_charging_w: wiredChargingW,
    wireless_charging_w: wirelessChargingW,
    reverse_charging: reverseCharging,
    regional_variant_note: options?.regionalVariantNote || "Global",
    specs
  };
}
function formatReleaseDateDDMMYYYY(announcedDate, releasedDate = "", statusRaw = "", fallbackYear = 0) {
  const candidates = [
    extractActualReleasedClause(statusRaw),
    releasedDate,
    announcedDate,
    extractExpectedReleaseClause(statusRaw),
    statusRaw
  ];
  const pad2 = (n) => String(n).padStart(2, "0");
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && parsed.hasDay && isValidReleaseYear(parsed.year)) {
      return `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year}`;
    }
  }
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && isValidReleaseYear(parsed.year)) {
      return `01/${pad2(parsed.month + 1)}/${parsed.year}`;
    }
  }
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && isValidReleaseYear(parsed.year)) {
      return `01/01/${parsed.year}`;
    }
  }
  return isValidReleaseYear(fallbackYear) ? `01/01/${fallbackYear}` : "";
}
function hasExactReleaseDay(device) {
  return parseExactReleaseTimestamp(
    device.announced_date || device.specs?.summary?.announced_date || "",
    device.released_date ?? device.specs?.summary?.released_date ?? "",
    device.specs?.summary?.status_raw ?? ""
  ).hasDay;
}
function normalizeBoxContentsArray(topLevel, specItems, specText) {
  const fromList = (list) => {
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const entry of list) {
      const cleaned = cleanText(entry);
      if (cleaned && !out.includes(cleaned)) out.push(cleaned);
    }
    return out;
  };
  const primary = fromList(specItems);
  if (primary.length > 0) return primary;
  const secondary = fromList(topLevel);
  if (secondary.length > 0) return secondary;
  const rawText = cleanText(specText);
  if (rawText && rawText.toLowerCase() !== BOX_CONTENTS_UNSPECIFIED.toLowerCase()) {
    const parsedItems = normalizeBoxItemsFromText(rawText);
    if (parsedItems.length > 0) return parsedItems;
    const split = rawText.split(/,|;/).map((s) => cleanText(s)).filter((s) => s.length >= 2);
    if (split.length > 0) return [...new Set(split)];
  }
  return [BOX_CONTENTS_UNSPECIFIED];
}
function formatDisplaySizeLabel(displaySizeInches) {
  if (!Number.isFinite(displaySizeInches) || displaySizeInches <= 0) return "";
  const formatted = Number.isInteger(displaySizeInches) ? String(displaySizeInches) : String(Math.round(displaySizeInches * 100) / 100);
  return `${formatted}"`;
}
function formatBatteryLabel(batteryMah) {
  if (!Number.isFinite(batteryMah) || batteryMah <= 0) return "";
  return `${Math.round(batteryMah)} mAh`;
}
function releaseDateToSortableInt(device) {
  const exact = parseExactReleaseTimestamp(
    device.announced_date || device.specs?.summary?.announced_date || "",
    device.released_date ?? device.specs?.summary?.released_date ?? "",
    device.specs?.summary?.status_raw ?? ""
  );
  if (exact.timestampMs > 0) {
    const dt = new Date(exact.timestampMs);
    const year = dt.getUTCFullYear();
    if (exact.hasMonth && exact.hasDay) {
      return year * 1e4 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
    }
    if (exact.hasMonth) {
      return year * 1e4 + (dt.getUTCMonth() + 1) * 100;
    }
    return year * 1e4;
  }
  const formatted = device.releaseDate || (isValidReleaseYear(device.release_year) ? `01/01/${device.release_year}` : "");
  const dmy = formatted.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    const day = Number.parseInt(dmy[1], 10);
    const month = Number.parseInt(dmy[2], 10);
    const year = Number.parseInt(dmy[3], 10);
    return year * 1e4 + month * 100 + day;
  }
  const my = formatted.match(/^(\d{2})\/(\d{4})$/);
  if (my) {
    const month = Number.parseInt(my[1], 10);
    const year = Number.parseInt(my[2], 10);
    return year * 1e4 + month * 100;
  }
  const yr = formatted.match(/^(\d{4})$/);
  if (yr) {
    return Number.parseInt(yr[1], 10) * 1e4;
  }
  const ts = device.release_timestamp_ms ?? 0;
  if (ts > 0) {
    const dt = new Date(ts);
    return dt.getUTCFullYear() * 1e4 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
  }
  return 0;
}
function withFormattedListingFields(device) {
  const displaySize = device.displaySize || formatDisplaySizeLabel(device.display_size_inches);
  const battery = device.battery || formatBatteryLabel(device.battery_mah);
  const rawRelease = formatReleaseDateDDMMYYYY(
    device.announced_date || device.specs?.summary?.announced_date || "",
    device.released_date ?? device.specs?.summary?.released_date ?? "",
    device.specs?.summary?.status_raw ?? "",
    device.release_year
  ) || formatReleaseDateDDMMYYYY(device.releaseDate || "", "", "", device.release_year) || "";
  const hdImage = normalizeHighResImageUrl(device.image_url ?? device.imageUrl);
  const boxContents = device.specs ? normalizeBoxContentsArray(
    device.boxContents,
    device.specs.extras.box_contents_items,
    device.specs.extras.box_contents
  ) : device.boxContents;
  return {
    ...device,
    image_url: hdImage,
    imageUrl: hdImage,
    displaySize,
    battery,
    releaseDate: rawRelease,
    ...boxContents !== void 0 ? { boxContents } : {}
  };
}
function isCancelledUnannouncedPrototype(device) {
  const statusRaw = (device.specs?.summary?.status_raw ?? "").toLowerCase();
  const announced = (device.announced_date || "").toLowerCase();
  const combined = `${statusRaw} ${announced}`;
  if (device.status === "rumored" || /\bcancell?ed\b|\bnot\s+(?:officially\s+)?announced\b|\brumou?red\b/i.test(combined)) {
    return true;
  }
  return false;
}
function buildSummaryDeviceDto(summary, options) {
  const tip = summary.tooltip || "";
  const announcedClause = tip.match(/\bAnnounced\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? "";
  const releasedClause = tip.match(/\b(?:Released|Exp\.\s*release)\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? "";
  const announcedDate = parseAnnouncedDate(announcedClause);
  const statusClause = releasedClause ? `Released ${cleanText(releasedClause)}` : "";
  const releasedDate = parseReleasedDate(statusClause);
  const releaseYear = parseReleaseYear(announcedClause, statusClause);
  const displaySizeInches = parseFirstFloat(tip, /(\d+(?:\.\d+)?)\s*[\u2033"\u201d]?\s*(?:inch(?:es)?\s*)?display/i);
  const chipsetMatch = tip.match(/display,\s*([^,]+?)\s+chipset/i);
  const chipset = chipsetMatch ? cleanText(chipsetMatch[1]) : "";
  const batteryMah = parseFirstInt(tip, /(\d{3,5})\s*mAh\s+battery/i);
  const maxRamGb = parseFirstInt(tip, /(\d{1,2})\s*GB\s*RAM/i);
  const storageMatch = tip.match(/(\d{2,4}\s*GB|\d\s*TB)\s+storage/i);
  const memoryVariants = storageMatch ? `${maxRamGb > 0 ? `${maxRamGb}GB / ` : ""}${cleanText(storageMatch[1])}` : "";
  const isRumoredOrCancelled = /\bcancell?ed\b|\brumou?red\b|\bnot\s+(?:officially\s+)?announced\b/i.test(tip);
  const isUpcoming = /exp\.\s*release|coming\s*soon|not\s+announced/i.test(tip) && !/released/i.test(tip);
  const { timestampMs: releaseTimestampMs } = parseExactReleaseTimestamp(announcedDate, releasedDate, statusClause);
  return {
    slug: summary.slug,
    brand_slug: summary.brandSlug,
    brand_name: summary.brandName,
    model_name: summary.modelName,
    deviceType: summary.deviceType,
    release_year: releaseYear,
    announced_date: announcedDate,
    released_date: releasedDate,
    release_timestamp_ms: releaseTimestampMs,
    displaySize: formatDisplaySizeLabel(displaySizeInches),
    battery: formatBatteryLabel(batteryMah),
    releaseDate: formatReleaseDateDDMMYYYY(announcedDate, releasedDate, statusClause, releaseYear),
    status: isRumoredOrCancelled ? "rumored" : isUpcoming ? "upcoming" : "available",
    is_latest: options?.isLatest ?? false,
    image_url: normalizeHighResImageUrl(summary.imageUrl),
    imageUrl: normalizeHighResImageUrl(summary.imageUrl),
    accent_hex: summary.accentHex,
    camera_style: summary.cameraStyle,
    performance_score: computePerformanceScore({
      chipset,
      maxRamGb,
      refreshRateHz: 60,
      releaseYear
    }),
    bands_2g: "",
    bands_3g: "",
    bands_4g: "",
    bands_5g: /\b5g\b/i.test(summary.modelName) ? "Yes" : "No",
    wifi: "",
    bluetooth: "",
    nfc: false,
    gps: "",
    usb: "",
    infrared: false,
    dimensions: "",
    weight_grams: 0,
    build_materials: "",
    ip_rating: "",
    sim_type: "",
    display_type: "",
    display_size_inches: displaySizeInches,
    display_resolution: "",
    display_ppi: 0,
    refresh_rate_hz: 60,
    peak_brightness_nits: 0,
    display_protection: "",
    os_and_ui: "",
    chipset,
    cpu_architecture: "",
    gpu: "",
    card_slot: "No",
    memory_variants: memoryVariants,
    max_ram_gb: maxRamGb,
    storage_type: "",
    main_cameras: "",
    main_camera_mp: 0,
    main_video: "",
    selfie_camera: "",
    selfie_camera_mp: 0,
    selfie_video: "",
    stereo_speakers: false,
    headphone_jack: false,
    fingerprint: "",
    sensors: "",
    battery_mah: batteryMah,
    battery_type: "",
    wired_charging_w: 0,
    wireless_charging_w: 0,
    reverse_charging: "No",
    regional_variant_note: options?.regionalVariantNote || "Global"
  };
}

// src/services/gsmarenaScraper.ts
var BASE_URL = "https://www.gsmarena.com";
var slugToPath = /* @__PURE__ */ new Map();
function hrefToSlug(href) {
  return href.trim().replace(/^\/+/, "").replace(/\.php$/i, "").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/_/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();
}
function rememberDevicePath(slug, sourcePath) {
  const cleanPath = sourcePath.trim().replace(/^\/+/, "");
  if (slug && cleanPath) {
    slugToPath.set(slug, cleanPath);
  }
}
function getRememberedPath(slug) {
  return slugToPath.get(slug);
}
function parseDeviceList($, selector, hintBrandSlug, requiredBrand, options) {
  const results = [];
  const seenSlugs = /* @__PURE__ */ new Set();
  $(selector).each((_, el) => {
    const $a = $(el);
    const href = ($a.attr("href") ?? "").trim();
    if (!href || !/\.php(?:[?#]|$)/i.test(href)) return;
    if (/(?:^|\/)[a-z0-9_-]+-phones-(?:f-)?\d+/i.test(href)) return;
    const $img = $a.find("img").first();
    const rawImgSrc = pickBestSrcsetUrl($img.attr("srcset")) || ($img.attr("data-src") ?? $img.attr("src") ?? "").trim();
    const imageUrl = normalizeHighResImageUrl(rawImgSrc);
    const tooltip = ($img.attr("title") ?? "").trim();
    const $label = $a.find("strong span, strong, span").first();
    const rawHtml = ($label.length ? $label.html() : $a.html()) ?? "";
    let rawName = loadHtml2(`<div>${rawHtml.replace(/<br\s*\/?>/gi, " ")}</div>`)("div").text().replace(/\s+/g, " ").trim();
    if (!rawName) {
      rawName = ($img.attr("alt") ?? $a.text() ?? "").replace(/\s+/g, " ").trim();
    }
    if (!rawName) return;
    const hintBrand = requiredBrand ?? (hintBrandSlug ? BRANDS.find((b) => b.slug === hintBrandSlug) : void 0);
    const effectiveRawName = hintBrand && !rawName.toLowerCase().startsWith(hintBrand.gsmarenaMakerName.toLowerCase()) ? `${hintBrand.parentBrandSlug ? hintBrand.gsmarenaMakerName : hintBrand.name} ${rawName}` : rawName;
    if (isExcludedDevice(effectiveRawName, href, tooltip)) {
      return;
    }
    if (requiredBrand && !matchesBrandRule(requiredBrand, effectiveRawName)) {
      return;
    }
    const resolvedBrand = requiredBrand ?? (options?.allowDynamicBrand ? resolveBrandOrDynamic(effectiveRawName, hintBrandSlug) : resolveSupportedBrand(effectiveRawName, hintBrandSlug));
    if (!resolvedBrand) return;
    const slug = hrefToSlug(href);
    if (seenSlugs.has(slug)) return;
    seenSlugs.add(slug);
    rememberDevicePath(slug, href);
    results.push({
      slug,
      sourcePath: href.replace(/^\/+/, ""),
      rawName: effectiveRawName,
      imageUrl,
      tooltip,
      brandSlug: resolvedBrand.slug,
      brandName: resolvedBrand.name,
      modelName: normalizeModelName(rawName, resolvedBrand),
      deviceType: detectDeviceType(effectiveRawName, tooltip),
      accentHex: resolvedBrand.accentHex,
      cameraStyle: resolvedBrand.cameraStyle,
      ...options?.fromHomepageLatest ? { fromHomepageLatest: true } : {}
    });
  });
  return results;
}
async function fetchMakersDirectory() {
  const result = await cacheService.getOrLoad(
    "gsmarena:makers",
    TTL_MAKERS_SECONDS,
    async () => {
      const html = await fetchHtml(`${BASE_URL}/makers.php3`, {
        referer: `${BASE_URL}/`
      });
      const $ = loadHtml2(html);
      const map = {};
      $(".st-text a").each((_, el) => {
        const $a = $(el);
        const href = ($a.attr("href") ?? "").trim();
        if (!href) return;
        const $clone = $a.clone();
        const spanText = $clone.find("span").text();
        $clone.find("span").remove();
        const makerName = $clone.text().replace(/\s+/g, " ").trim().toLowerCase();
        const countMatch = spanText.match(/(\d+)/);
        const deviceCount = countMatch ? Number.parseInt(countMatch[1], 10) : 0;
        if (makerName) {
          map[makerName] = { path: href.replace(/^\/+/, ""), deviceCount };
        }
      });
      return map;
    },
    { shouldCache: (m) => Object.keys(m).length > 10 }
  );
  return result.value;
}
function lookupMakerInfo(makers, brand) {
  if (!makers) return void 0;
  const targetName = brand.gsmarenaMakerName.toLowerCase();
  return makers[targetName] ?? Object.values(makers).find(
    (info) => info.path.toLowerCase().startsWith(`${targetName}-phones-`)
  );
}
async function resolveBrandPath(brand) {
  const cachedMakers = cacheService.get("gsmarena:makers")?.value;
  const match = lookupMakerInfo(cachedMakers, brand);
  if (match?.path) return match.path;
  return brand.gsmarenaPath;
}
var MIN_RELEASE_YEAR = 2e3;
var TTL_RAW_PAGE_SECONDS = 6 * 60 * 60;
var EXPECTED_CARDS_PER_PAGE = 40;
function extractTooltipDateClauses(tooltip) {
  if (!tooltip) return { announcedClause: "", releasedClause: "" };
  const announcedClause = tooltip.match(/\bAnnounced\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1]?.trim() ?? "";
  const releasedClause = tooltip.match(/\b(?:Released|Exp\.\s*release)\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1]?.trim() ?? "";
  return { announcedClause, releasedClause };
}
function extractYearFromClause(clause) {
  if (!clause) return null;
  const maxYear = (/* @__PURE__ */ new Date()).getUTCFullYear();
  const patterns = [
    /\b(199\d|20\d{2})\s*,?\s*[A-Za-z]+\s*,?\s*\d{1,2}\b/gi,
    /\b\d{1,2}\s*,?\s*[A-Za-z]+\s*,?\s*(199\d|20\d{2})\b/gi,
    /\b[A-Za-z]+\s+\d{1,2}\s*,?\s*(199\d|20\d{2})\b/gi,
    /\b(199\d|20\d{2})\s*,?\s*[A-Za-z]+\b/gi,
    /\b[A-Za-z]+\s*,?\s*(199\d|20\d{2})\b/gi,
    /\b(?:Q[1-4]\s+)?(199\d|20\d{2})\b/gi
  ];
  for (const re of patterns) {
    for (const m of clause.matchAll(re)) {
      const yr = Number.parseInt(m[1], 10);
      if (yr >= 1990 && yr <= maxYear) return yr;
    }
  }
  return null;
}
function extractYearFromTooltip(tooltip) {
  if (!tooltip) return null;
  const { announcedClause, releasedClause } = extractTooltipDateClauses(tooltip);
  return extractYearFromClause(releasedClause) ?? extractYearFromClause(announcedClause);
}
function extractTimestampFromTooltip(tooltip) {
  if (!tooltip) return 0;
  const { announcedClause, releasedClause } = extractTooltipDateClauses(tooltip);
  return parseExactReleaseTimestamp(
    announcedClause,
    releasedClause,
    releasedClause ? `Released ${releasedClause}` : ""
  ).timestampMs;
}
function buildPageUrl(basePath, page, pageTemplate, pageUrls) {
  const cleanBase = basePath.trim().replace(/^\/+/, "");
  if (page <= 1) return `${BASE_URL}/${cleanBase}`;
  const exactHref = pageUrls?.[page];
  if (exactHref) {
    const cleanExact = exactHref.trim().replace(/^\/+/, "");
    return cleanExact.startsWith("http://") || cleanExact.startsWith("https://") ? cleanExact : `${BASE_URL}/${cleanExact}`;
  }
  if (pageTemplate && /-p\d+\.php(?:[?#]|$)/i.test(pageTemplate)) {
    const cleanTemplate = pageTemplate.trim().replace(/^\/+/, "");
    const substituted = cleanTemplate.replace(/-p\d+(\.php(?:[?#]|$))/i, `-p${page}$1`);
    return substituted.startsWith("http://") || substituted.startsWith("https://") ? substituted : `${BASE_URL}/${substituted}`;
  }
  const match = cleanBase.match(/^([a-z0-9_-]+)-phones-(\d+)r?\.php$/i);
  if (match) {
    return `${BASE_URL}/${match[1]}-phones-f-${match[2]}-0-p${page}.php`;
  }
  const pagedMatch = cleanBase.match(/^([a-z0-9_-]+)-phones-f-(\d+)-(\d+)-p\d+\.php$/i);
  if (pagedMatch) {
    return `${BASE_URL}/${pagedMatch[1]}-phones-f-${pagedMatch[2]}-${pagedMatch[3]}-p${page}.php`;
  }
  return `${BASE_URL}/${cleanBase}`;
}
function parsePaginationMeta($, currentPage, options) {
  let maxPage = currentPage;
  let pageTemplate;
  const pageUrls = {};
  const recordPageHref = (pageNum, href) => {
    if (!Number.isFinite(pageNum) || pageNum < 1) return;
    if (pageNum > maxPage) maxPage = pageNum;
    const cleanHref = href.trim();
    if (!cleanHref || cleanHref === "#") return;
    if (!pageUrls[pageNum]) {
      pageUrls[pageNum] = cleanHref.replace(/^\/+/, "");
    }
    if (!pageTemplate && /-p\d+\.php(?:[?#]|$)/i.test(cleanHref)) {
      pageTemplate = cleanHref.replace(/^\/+/, "");
    }
  };
  const inspectEl = (_, el) => {
    const $el = $(el);
    const text = $el.text().replace(/\s+/g, " ").trim();
    const href = ($el.attr("href") ?? "").trim();
    let parsedPageFromText = null;
    if (/^\d+$/.test(text)) {
      const n = Number.parseInt(text, 10);
      if (Number.isFinite(n) && n >= 1) {
        parsedPageFromText = n;
        if (n > maxPage) maxPage = n;
      }
    }
    if (!href || href === "#") return;
    const hrefMatch = href.match(/-p(\d+)\.php(?:[?#]|$)/i);
    if (hrefMatch) {
      const n = Number.parseInt(hrefMatch[1], 10);
      recordPageHref(n, href);
    } else if (parsedPageFromText !== null) {
      recordPageHref(parsedPageFromText, href);
    }
  };
  $(
    '.nav-pages a, .nav-pages strong, .review-nav a[href*="-p"], .nav-pages-prevnext a, a.pages-next, a.prevnextbutton, link[rel="next"]'
  ).each(inspectEl);
  const nextCandidates = $(
    '.nav-pages a.prevnextbutton[title*="Next" i], .review-nav a.prevnextbutton[title*="Next" i], a.pages-next, a[title="Next page" i], link[rel="next"]'
  );
  let nextEnabled = false;
  nextCandidates.each((_, el) => {
    const $btn = $(el);
    if ($btn.hasClass("disabled")) return;
    const href = ($btn.attr("href") ?? "").trim();
    if (!href || href === "#") return;
    const targetMatch = href.match(/-p(\d+)\.php(?:[?#]|$)/i);
    if (targetMatch) {
      const nextNum = Number.parseInt(targetMatch[1], 10);
      if (nextNum <= currentPage) return;
      recordPageHref(nextNum, href);
    }
    nextEnabled = true;
  });
  const expectedCount = options?.expectedDeviceCount ?? 0;
  const rawCount = options?.rawCardCount ?? 0;
  const effectivePerPage = rawCount >= 25 ? rawCount : EXPECTED_CARDS_PER_PAGE;
  if (expectedCount > effectivePerPage * maxPage && rawCount >= 20) {
    const estimated = Math.ceil(expectedCount / effectivePerPage);
    if (estimated > maxPage) {
      maxPage = estimated;
    }
  }
  const hasNextPage = currentPage < maxPage || nextEnabled;
  if (hasNextPage && maxPage <= currentPage) {
    maxPage = currentPage + 1;
  }
  return { totalPages: Math.max(1, maxPage), hasNextPage, pageTemplate, pageUrls };
}
function isValidRawPage(page, expectedDeviceCount = 0, upstreamPage = 1) {
  if (!page || !Array.isArray(page.items)) return false;
  if (!Number.isFinite(page.totalPages) || page.totalPages < 1) return false;
  if (page.items.length === 0 && !page.reachedPre2000) return false;
  if (upstreamPage === 1 && expectedDeviceCount >= 30 && page.rawCardCount < 10 && page.totalPages <= 1 && !page.hasNextPage) {
    return false;
  }
  return true;
}
function parseRawMakerPageHtml(html, upstreamPage, hintBrandSlug, expectedDeviceCount = 0) {
  const $ = loadHtml2(html);
  let rawCardCount = $(".makers ul li").length;
  let rawItems = parseDeviceList($, ".makers ul li a", hintBrandSlug);
  if (rawItems.length === 0 && rawCardCount === 0) {
    rawCardCount = $(".section-body ul li").length;
    rawItems = parseDeviceList($, ".section-body ul li a", hintBrandSlug);
  }
  if (rawItems.length === 0) {
    const fallbackLinks = $('div.makers a[href$=".php"]').length;
    if (fallbackLinks > 0) {
      rawCardCount = Math.max(rawCardCount, fallbackLinks);
      rawItems = parseDeviceList($, 'div.makers a[href$=".php"]', hintBrandSlug);
    }
  }
  const { totalPages, hasNextPage, pageTemplate, pageUrls } = parsePaginationMeta($, upstreamPage, {
    expectedDeviceCount,
    rawCardCount
  });
  let datedCount = 0;
  let pre2000Count = 0;
  const recentYears = [];
  const filtered = [];
  for (const item of rawItems) {
    const year = extractYearFromTooltip(item.tooltip);
    if (year !== null) {
      datedCount++;
      recentYears.push(year);
      if (year < MIN_RELEASE_YEAR) {
        pre2000Count++;
        continue;
      }
    }
    filtered.push(item);
  }
  const tailYears = recentYears.slice(-3);
  const tailAllPre2000 = tailYears.length >= 2 && tailYears.every((y) => y < MIN_RELEASE_YEAR);
  const majorityPre2000 = datedCount > 0 && pre2000Count >= Math.max(2, Math.ceil(datedCount * 0.5));
  const allPre2000 = datedCount > 0 && pre2000Count === datedCount;
  const reachedPre2000 = allPre2000 || upstreamPage > 1 && (tailAllPre2000 || majorityPre2000);
  return {
    items: filtered,
    rawCardCount,
    totalPages,
    hasNextPage,
    reachedPre2000,
    pageTemplate,
    pageUrls
  };
}
async function fetchRawMakerPage(makerKey, basePath, upstreamPage, hintBrandSlug, expectedDeviceCount = 0, pageTemplate, pageUrls) {
  const cacheKey = `raw-maker:${makerKey.toLowerCase()}:p${upstreamPage}`;
  const cached = await cacheService.getOrLoad(
    cacheKey,
    TTL_RAW_PAGE_SECONDS,
    async () => {
      const url = buildPageUrl(basePath, upstreamPage, pageTemplate, pageUrls);
      const html = await fetchHtml(url, { referer: `${BASE_URL}/makers.php3` });
      return parseRawMakerPageHtml(html, upstreamPage, hintBrandSlug, expectedDeviceCount);
    },
    {
      swr: true,
      isValid: (p) => isValidRawPage(p, expectedDeviceCount, upstreamPage),
      shouldCache: (p) => isValidRawPage(p, expectedDeviceCount, upstreamPage)
    }
  );
  return cached.value;
}
async function fetchBrandListing(brand, page, pageSize = 20) {
  const safePage = Math.max(1, Math.floor(page));
  const cachedMakers = cacheService.get("gsmarena:makers")?.value;
  const cachedMatch = lookupMakerInfo(cachedMakers, brand);
  let basePath = cachedMatch?.path ?? brand.gsmarenaPath;
  let expectedDeviceCount = cachedMatch?.deviceCount ?? brand.defaultCount;
  const needsFiltering = Boolean(brand.includePattern || brand.excludePattern);
  if (!needsFiltering) {
    const makerLower = brand.gsmarenaMakerName.toLowerCase();
    const cachedRefPage = safePage > 1 ? cacheService.get(`raw-maker:${makerLower}:p${safePage - 1}`)?.value ?? cacheService.get(`raw-maker:${makerLower}:p1`)?.value : void 0;
    const refTemplate = cachedRefPage?.pageTemplate;
    const refPageUrls = cachedRefPage?.pageUrls;
    let rawPage;
    try {
      rawPage = await fetchRawMakerPage(
        brand.gsmarenaMakerName,
        basePath,
        safePage,
        brand.slug,
        expectedDeviceCount,
        refTemplate,
        refPageUrls
      );
    } catch (error) {
      if (error instanceof UpstreamError && error.statusCode === 404 && !cachedMatch) {
        const makers = await fetchMakersDirectory();
        const resolved = lookupMakerInfo(makers, brand);
        if (resolved?.path && resolved.path !== basePath) {
          basePath = resolved.path;
          expectedDeviceCount = resolved.deviceCount;
          rawPage = await fetchRawMakerPage(
            brand.gsmarenaMakerName,
            basePath,
            safePage,
            brand.slug,
            expectedDeviceCount,
            refTemplate,
            refPageUrls
          );
        } else {
          throw error;
        }
      } else {
        throw error;
      }
    }
    const items = rawPage.items.filter((item) => matchesBrandRule(brand, item.rawName));
    const sorted = items.map((item, idx) => ({ item, idx, ts: extractTimestampFromTooltip(item.tooltip) })).sort((a, b) => {
      if (a.ts !== b.ts) return b.ts - a.ts;
      return a.idx - b.idx;
    }).map((e) => e.item);
    const knownTotalPages = Math.max(1, rawPage.totalPages, cachedRefPage?.totalPages ?? 1);
    const hasNextPage2 = (rawPage.hasNextPage || safePage < knownTotalPages) && !rawPage.reachedPre2000;
    const totalPages = rawPage.reachedPre2000 ? Math.max(1, safePage) : Math.max(1, knownTotalPages, safePage + (hasNextPage2 ? 1 : 0));
    return {
      items: sorted,
      page: safePage,
      currentPage: safePage,
      hasNextPage: hasNextPage2,
      totalPages
    };
  }
  const collected = [];
  const seen = /* @__PURE__ */ new Set();
  const targetCount = safePage * pageSize;
  const maxScanBudget = 25;
  let upstreamPage = 1;
  let parentTotalPages = 1;
  let parentHasNext = true;
  let totalRawScanned = 0;
  let discoveredTemplate;
  let discoveredPageUrls = {};
  while (upstreamPage <= maxScanBudget) {
    let rawPage;
    try {
      rawPage = await fetchRawMakerPage(
        brand.gsmarenaMakerName,
        basePath,
        upstreamPage,
        brand.parentBrandSlug ?? brand.slug,
        expectedDeviceCount,
        discoveredTemplate,
        discoveredPageUrls
      );
    } catch (error) {
      if (upstreamPage === 1) throw error;
      parentHasNext = false;
      break;
    }
    if (rawPage.pageTemplate && !discoveredTemplate) {
      discoveredTemplate = rawPage.pageTemplate;
    }
    if (rawPage.pageUrls) {
      discoveredPageUrls = { ...discoveredPageUrls, ...rawPage.pageUrls };
    }
    parentTotalPages = Math.max(parentTotalPages, rawPage.totalPages);
    totalRawScanned += rawPage.items.length;
    for (const item of rawPage.items) {
      if (!matchesBrandRule(brand, item.rawName)) continue;
      if (seen.has(item.slug)) continue;
      seen.add(item.slug);
      collected.push({
        ...item,
        brandSlug: brand.slug,
        brandName: brand.name,
        modelName: normalizeModelName(item.rawName, brand),
        accentHex: brand.accentHex,
        cameraStyle: brand.cameraStyle
      });
    }
    parentHasNext = rawPage.hasNextPage && !rawPage.reachedPre2000;
    if (collected.length >= targetCount + 1 || !parentHasNext || upstreamPage >= parentTotalPages) {
      break;
    }
    upstreamPage++;
  }
  const sortedCollected = collected.map((item, idx) => ({ item, idx, ts: extractTimestampFromTooltip(item.tooltip) })).sort((a, b) => {
    if (a.ts !== b.ts) return b.ts - a.ts;
    return a.idx - b.idx;
  }).map((e) => e.item);
  const start = (safePage - 1) * pageSize;
  const pageItems = sortedCollected.slice(start, start + pageSize);
  const moreAlreadyCollected = sortedCollected.length > start + pageSize;
  const hasNextPage = moreAlreadyCollected || parentHasNext;
  let estimatedTotalPages;
  if (!parentHasNext && upstreamPage >= parentTotalPages) {
    estimatedTotalPages = Math.max(1, Math.ceil(sortedCollected.length / pageSize));
  } else {
    const density = totalRawScanned > 0 ? sortedCollected.length / totalRawScanned : 0.25;
    const avgParentPerPage = upstreamPage > 0 ? totalRawScanned / upstreamPage : EXPECTED_CARDS_PER_PAGE;
    const estimatedTotalItems = Math.max(
      sortedCollected.length,
      Math.round(parentTotalPages * avgParentPerPage * Math.max(density, 0.08))
    );
    estimatedTotalPages = Math.max(safePage + (hasNextPage ? 1 : 0), Math.ceil(estimatedTotalItems / pageSize));
  }
  return {
    items: pageItems,
    page: safePage,
    currentPage: safePage,
    hasNextPage,
    totalPages: Math.max(1, estimatedTotalPages)
  };
}
var TABLET_MAKER_SLUGS = [
  "apple",
  "samsung",
  "xiaomi",
  "honor",
  "lenovo"
];
var LATEST_PHONE_MAKER_SLUGS = [
  "samsung",
  "apple",
  "xiaomi"
];
var LATEST_ALL_MAKER_SLUGS = [
  "apple",
  "samsung",
  "xiaomi"
];
async function fetchLatestListing(type = "all") {
  const seen = /* @__PURE__ */ new Set();
  const combined = [];
  const pushUnique = (list) => {
    for (const item of list) {
      if (type !== "all" && item.deviceType !== type) continue;
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        combined.push(item);
      }
    }
  };
  const targetSlugs = type === "tablet" ? TABLET_MAKER_SLUGS : type === "phone" ? LATEST_PHONE_MAKER_SLUGS : LATEST_ALL_MAKER_SLUGS;
  const tasks = [];
  tasks.push(
    (async () => {
      try {
        const homeHtml = await fetchHtml(`${BASE_URL}/`, {
          referer: `${BASE_URL}/`,
          timeoutMs: 6e3,
          maxRetries: 0
        });
        const $home = loadHtml2(homeHtml);
        return [
          ...parseDeviceList($home, ".module-latest a.module-phones-link", void 0, void 0, {
            allowDynamicBrand: true,
            fromHomepageLatest: true
          }),
          ...parseDeviceList($home, ".module-phones a.module-phones-link", void 0, void 0, {
            allowDynamicBrand: true,
            fromHomepageLatest: true
          })
        ];
      } catch {
        return [];
      }
    })()
  );
  for (const slug of targetSlugs) {
    const brand = BRANDS.find((b) => b.slug === slug);
    if (!brand) continue;
    tasks.push(
      (async () => {
        try {
          const basePath = await resolveBrandPath(brand);
          const rawPage = await fetchRawMakerPage(
            brand.gsmarenaMakerName,
            basePath,
            1,
            brand.slug
          );
          return rawPage.items.filter((item) => {
            if (item.brandSlug !== brand.slug) return true;
            return matchesBrandRule(brand, item.rawName);
          });
        } catch {
          return [];
        }
      })()
    );
  }
  const settled = await Promise.all(tasks);
  for (const list of settled) {
    pushUnique(list);
  }
  return combined;
}
function inferBrandSlugsFromQuery(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const matched = /* @__PURE__ */ new Set();
  for (const brand of BRANDS) {
    if (q.includes(brand.name.toLowerCase()) || q.includes(brand.slug)) {
      matched.add(brand.slug);
    }
  }
  const familyAliases = [
    [/\b(iphone|ipad|ios|ipados)\b/i, "apple"],
    [/\bgalaxy\b/i, "samsung"],
    [/\bpixel\b/i, "google"],
    [/\b(edge|razr|moto\s*[ge])\b/i, "motorola"],
    [/\bxperia\b/i, "sony"],
    [/\b(rog\s*phone|zenfone)\b/i, "asus"],
    [/\bfind\s*[xn]\b|\breno\b/i, "oppo"],
    [/\bnord\b/i, "oneplus"],
    [/\b(mate|pura|nova|pocket)\b/i, "huawei"],
    [/\bmagic\s*\d|\bmagic\s*v/i, "honor"],
    [/\b(camon|phantom|pova|spark)\b/i, "tecno"],
    [/\b(gt\s*\d|note\s*\d+\s*pro|zero\s*\d)\b/i, "infinix"],
    [/\bphone\s*\([1234]/i, "nothing"],
    [/\baxon\b/i, "zte"],
    [/\baquos\b/i, "sharp"],
    [/\barmor\b/i, "ulefone"]
  ];
  for (const [pattern, slug] of familyAliases) {
    if (pattern.test(q)) {
      matched.add(slug);
    }
  }
  return [...matched];
}
async function fetchDeviceBySlug(slug, options) {
  const normalizedSlug = hrefToSlug(slug);
  let sourcePath = getRememberedPath(normalizedSlug);
  if (!sourcePath && /-\d{3,6}$/.test(normalizedSlug)) {
    const idMatch = normalizedSlug.match(/^(.*)-(\d{3,6})$/);
    if (idMatch) {
      sourcePath = `${idMatch[1].replace(/-/g, "_")}-${idMatch[2]}.php`;
    }
  }
  if (!sourcePath) {
    const guessedBrands = inferBrandSlugsFromQuery(normalizedSlug.replace(/-/g, " "));
    const candidateBrandSlug = options?.hintBrandSlug ?? guessedBrands[0];
    if (candidateBrandSlug) {
      const brand = BRANDS.find((b) => b.slug === candidateBrandSlug);
      if (brand) {
        const listing = await fetchBrandListing(brand, 1, 40);
        const match = listing.items.find(
          (c) => c.slug === normalizedSlug || c.slug.startsWith(`${normalizedSlug}-`)
        ) ?? listing.items.find((c) => normalizedSlug.includes(c.modelName.toLowerCase().replace(/[^a-z0-9]+/g, "-")));
        if (match) {
          sourcePath = match.sourcePath;
          rememberDevicePath(normalizedSlug, sourcePath);
        }
      }
    }
  }
  if (!sourcePath) {
    throw new UpstreamError(`Device not found for slug "${slug}"`, 404, false);
  }
  const html = await fetchHtml(`${BASE_URL}/${sourcePath}`, {
    referer: `${BASE_URL}/`,
    timeoutMs: options?.timeoutMs,
    maxRetries: options?.maxRetries ?? 0,
    retryOn429: options?.retryOn429 ?? false
  });
  const parsed = parseDeviceDetailHtml(html, normalizedSlug, {
    hintBrandSlug: options?.hintBrandSlug
  });
  if (!parsed) {
    throw new UpstreamError(`Could not parse device specifications for "${slug}"`, 502, false);
  }
  if (isExcludedDevice(
    `${parsed.brand_name} ${parsed.model_name}`,
    normalizedSlug,
    parsed.os_and_ui,
    parsed.display_size_inches
  ) || /\b(watchos|wear\s*os)\b/i.test(parsed.os_and_ui)) {
    throw new UpstreamError(
      `Device "${slug}" is excluded (only phones and tablets are supported)`,
      404,
      false
    );
  }
  if (!hasExactReleaseDay(parsed)) {
    const target = parseTargetMonthYear(parsed);
    if (target) {
      let resolvedDay;
      const newsCandidate = extractLinkedNewsArticleCandidate(html, target.year, target.month);
      if (newsCandidate.exactDateDDMMYYYY) {
        resolvedDay = newsCandidate.exactDateDDMMYYYY;
      } else if (newsCandidate.articlePath && !options?.skipReviewFetch && !isRateLimited()) {
        try {
          const articleHtml = await fetchHtml(`${BASE_URL}/${newsCandidate.articlePath}`, {
            referer: `${BASE_URL}/${sourcePath}`,
            timeoutMs: 2500,
            maxRetries: 0,
            retryOn429: false
          });
          resolvedDay = extractSameMonthDayFromArticleHtml(articleHtml, target.year, target.month) ?? void 0;
        } catch {
        }
      }
      if (resolvedDay) {
        const [dd, mm, yyyy] = resolvedDay.split("/").map((n) => Number.parseInt(n, 10));
        parsed.releaseDate = resolvedDay;
        parsed.released_date = resolvedDay;
        parsed.release_timestamp_ms = Date.UTC(yyyy, mm - 1, dd);
        if (parsed.specs) {
          parsed.specs.summary.released_date = resolvedDay;
        }
      }
    }
  }
  if (!options?.skipReviewFetch && !isRateLimited() && parsed.specs && parsed.specs.extras.box_contents_items.length === 0) {
    const reviewPath = extractReviewPath(html);
    if (reviewPath) {
      try {
        const reviewHtml = await fetchHtml(`${BASE_URL}/${reviewPath}`, {
          referer: `${BASE_URL}/${sourcePath}`,
          timeoutMs: 3500,
          maxRetries: 0,
          retryOn429: false
        });
        const boxItems = parseBoxContentsFromReviewHtml(reviewHtml);
        if (boxItems.length > 0) {
          parsed.specs.extras.box_contents_items = boxItems;
          parsed.specs.extras.box_contents = boxItems.join(", ");
          parsed.boxContents = boxItems;
        }
      } catch {
      }
    }
  }
  parsed.boxContents = parsed.specs?.extras.box_contents_items.length ? parsed.specs.extras.box_contents_items : [BOX_CONTENTS_UNSPECIFIED];
  return parsed;
}

// src/services/deviceService.ts
var PAGE_SIZE = 20;
var BRAND_PAGE_SIZE = 40;
var LISTING_HYDRATE_CONCURRENCY = 2;
var HYDRATE_DEVICE_TIMEOUT_MS = 2500;
var BRAND_HYDRATE_LIMIT = 4;
var BRAND_HYDRATE_DEADLINE_MS = 2600;
var LATEST_HYDRATE_LIMIT = 6;
var LATEST_HYDRATE_DEADLINE_MS = 2800;
function cacheExactDateFromDevice(device) {
  if (!device?.slug) return;
  const formatted = withFormattedListingFields(device);
  const entry = {
    releaseDate: formatted.releaseDate ?? "",
    released_date: formatted.released_date ?? formatted.specs?.summary?.released_date ?? "",
    announced_date: formatted.announced_date || formatted.specs?.summary?.announced_date || "",
    release_year: formatted.release_year,
    release_timestamp_ms: formatted.release_timestamp_ms ?? 0,
    hasExactDay: hasExactReleaseDay(formatted),
    ...formatted.display_size_inches > 0 ? { display_size_inches: formatted.display_size_inches } : {},
    ...formatted.battery_mah > 0 ? { battery_mah: formatted.battery_mah } : {}
  };
  cacheService.set(`exact-date:${formatted.slug}`, entry, TTL_EXACT_DATE_SECONDS);
}
function applyCachedExactDate(device) {
  const cached = cacheService.get(`exact-date:${device.slug}`)?.value;
  if (!cached) return withFormattedListingFields(device);
  const merged = {
    ...device,
    releaseDate: cached.releaseDate || device.releaseDate,
    released_date: cached.released_date || device.released_date,
    announced_date: cached.announced_date || device.announced_date,
    release_year: cached.release_year > 0 ? cached.release_year : device.release_year,
    release_timestamp_ms: cached.release_timestamp_ms > 0 ? cached.release_timestamp_ms : device.release_timestamp_ms,
    display_size_inches: device.display_size_inches > 0 ? device.display_size_inches : cached.display_size_inches ?? device.display_size_inches,
    battery_mah: device.battery_mah > 0 ? device.battery_mah : cached.battery_mah ?? device.battery_mah
  };
  return withFormattedListingFields(merged);
}
function applyRegionalNote(device, countryCode) {
  const note = resolveRegionalNote(countryCode);
  if (device.regional_variant_note === note) return device;
  return { ...device, regional_variant_note: note };
}
function mapSummariesInstant(summaries, options) {
  return summaries.map((summary) => {
    const cached = cacheService.get(`device:${summary.slug}`) ?? cacheService.get(`latest-detail:${summary.slug}`);
    if (cached) {
      const merged = options?.isLatest !== void 0 ? { ...cached.value, is_latest: options.isLatest } : cached.value;
      return withFormattedListingFields(merged);
    }
    return applyCachedExactDate(
      buildSummaryDeviceDto(summary, { isLatest: options?.isLatest })
    );
  });
}
async function getAllBrands() {
  return cacheService.getOrLoad(
    "brands:all",
    TTL_LIST_SECONDS,
    async () => {
      let makers = {};
      try {
        makers = await fetchMakersDirectory();
      } catch {
      }
      return BRANDS.map((brand) => {
        if (brand.parentBrandSlug) {
          const parentCount = makers[brand.gsmarenaMakerName.toLowerCase()]?.deviceCount ?? 0;
          const estimated = parentCount > 0 ? Math.max(brand.defaultCount, Math.round(parentCount * 0.25)) : brand.defaultCount;
          return toBrandDto(brand, estimated);
        }
        const makerCount = makers[brand.gsmarenaMakerName.toLowerCase()]?.deviceCount;
        return toBrandDto(brand, makerCount && makerCount > 0 ? makerCount : brand.defaultCount);
      });
    },
    { swr: true }
  );
}
function isValidBrandPagePayload(payload) {
  return Boolean(payload) && Array.isArray(payload.items) && payload.items.length > 0 && Number.isFinite(payload.page) && payload.page >= 1 && Number.isFinite(payload.currentPage) && payload.currentPage >= 1 && Number.isFinite(payload.totalPages) && payload.totalPages >= 1;
}
async function getDevicesByBrand(brandSlug, page = 1, countryCode) {
  const brand = getBrandBySlug(brandSlug);
  if (!brand) {
    throw new UpstreamError(`Brand "${brandSlug}" is not in the 38 supported brands`, 404, false);
  }
  const safePage = Math.max(1, Math.floor(page));
  const result = await cacheService.getOrLoad(
    `brand:${brand.slug}:p${safePage}`,
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchBrandListing(brand, safePage, BRAND_PAGE_SIZE);
      const filtered = mapSummariesInstant(listing.items).filter(
        (d) => (d.release_year === 0 || isValidReleaseYear(d.release_year)) && !isCancelledUnannouncedPrototype(d) && !isExcludedDevice(
          `${d.brand_name} ${d.model_name}`,
          d.slug,
          d.os_and_ui,
          d.display_size_inches
        )
      );
      const baseSorted = filtered.map((d, idx) => ({ d, idx, sortDate: releaseDateToSortableInt(d) })).sort((a, b) => {
        if (a.sortDate !== b.sortDate) {
          return b.sortDate - a.sortDate;
        }
        return a.idx - b.idx;
      }).map((e) => withFormattedListingFields(e.d));
      const hydrated = await hydrateListingDevices(baseSorted, {
        concurrency: LISTING_HYDRATE_CONCURRENCY,
        maxTargets: BRAND_HYDRATE_LIMIT,
        deadlineMs: BRAND_HYDRATE_DEADLINE_MS,
        perDeviceTimeoutMs: HYDRATE_DEVICE_TIMEOUT_MS,
        hintBrandSlug: brand.slug
      });
      const items = hydrated.filter(
        (d) => (d.release_year === 0 || isValidReleaseYear(d.release_year)) && !isCancelledUnannouncedPrototype(d) && !isExcludedDevice(
          `${d.brand_name} ${d.model_name}`,
          d.slug,
          d.os_and_ui,
          d.display_size_inches
        )
      ).map((d, idx) => ({ d, idx, sortDate: releaseDateToSortableInt(d) })).sort((a, b) => {
        if (a.sortDate !== b.sortDate) {
          return b.sortDate - a.sortDate;
        }
        return a.idx - b.idx;
      }).map((e) => withFormattedListingFields(e.d));
      const currentPage = listing.currentPage || listing.page || safePage;
      const hasNextPage = listing.hasNextPage;
      const totalPages = Math.max(1, listing.totalPages, currentPage + (hasNextPage ? 1 : 0));
      const payload = {
        items,
        page: currentPage,
        currentPage,
        hasNextPage,
        totalPages
      };
      return payload;
    },
    {
      isValid: isValidBrandPagePayload,
      shouldCache: isValidBrandPagePayload,
      swr: true
    }
  );
  return {
    ...result,
    value: {
      ...result.value,
      items: result.value.items.map(
        (d) => applyRegionalNote(withFormattedListingFields(d), countryCode)
      )
    }
  };
}
function needsListingHydration(device) {
  if (device.specs) return false;
  if (cacheService.get(`exact-date:${device.slug}`)) return false;
  const hasDisplay = Boolean(device.displaySize) && device.display_size_inches > 0;
  const hasBattery = Boolean(device.battery) && device.battery_mah > 0;
  const hasFullDate = hasExactReleaseDay(device);
  return !hasDisplay || !hasBattery || !hasFullDate;
}
async function hydrateSingleDevice(slug, options) {
  const fullCached = cacheService.get(`device:${slug}`);
  if (fullCached) {
    cacheExactDateFromDevice(fullCached.value);
    return withFormattedListingFields(fullCached.value);
  }
  const lightCached = cacheService.get(`latest-detail:${slug}`);
  if (lightCached) {
    cacheExactDateFromDevice(lightCached.value);
    return withFormattedListingFields(lightCached.value);
  }
  if (isRateLimited()) {
    return null;
  }
  const strictTimeoutMs = Math.min(HYDRATE_DEVICE_TIMEOUT_MS, options.timeoutMs);
  const result = await cacheService.getOrLoad(
    `latest-detail:${slug}`,
    TTL_DEVICE_SECONDS,
    async () => {
      const detailed = await fetchDeviceBySlug(slug, {
        hintBrandSlug: options.hintBrandSlug,
        timeoutMs: strictTimeoutMs,
        skipReviewFetch: true,
        maxRetries: 0,
        retryOn429: false
      });
      const formatted = withFormattedListingFields(detailed);
      cacheExactDateFromDevice(formatted);
      return formatted;
    },
    { swr: true, shouldCache: (d) => Boolean(d?.slug) }
  );
  cacheExactDateFromDevice(result.value);
  return withFormattedListingFields(result.value);
}
async function hydrateListingDevices(devices, options) {
  if (devices.length === 0) return [];
  const seenTargets = /* @__PURE__ */ new Set();
  const targets = [];
  const limit = options.maxTargets ?? devices.length;
  for (const device of devices) {
    if (targets.length >= limit) break;
    if (!needsListingHydration(device)) continue;
    if (seenTargets.has(device.slug)) continue;
    seenTargets.add(device.slug);
    targets.push(device);
  }
  const updates = /* @__PURE__ */ new Map();
  if (targets.length > 0 && !isRateLimited()) {
    const hydratedResults = await runWithConcurrency(
      targets,
      options.concurrency ?? LISTING_HYDRATE_CONCURRENCY,
      options.deadlineMs,
      async (target, remainingMs) => {
        if (isRateLimited()) return null;
        return hydrateSingleDevice(target.slug, {
          hintBrandSlug: target.brand_slug || options.hintBrandSlug,
          timeoutMs: Math.min(
            options.perDeviceTimeoutMs ?? HYDRATE_DEVICE_TIMEOUT_MS,
            Math.max(800, remainingMs - 150)
          )
        });
      }
    );
    for (const hydrated of hydratedResults) {
      if (hydrated) {
        updates.set(hydrated.slug, hydrated);
      }
    }
  }
  return devices.map((item) => {
    const hydrated = updates.get(item.slug);
    if (!hydrated) return applyCachedExactDate(item);
    const merged = options.isLatest !== void 0 ? { ...hydrated, is_latest: options.isLatest } : { ...hydrated, is_latest: item.is_latest };
    return withFormattedListingFields(merged);
  });
}
function sortAndFilterLatest(devices, type, sourceOrder, homepageLatestSlugs) {
  const deduped = /* @__PURE__ */ new Map();
  for (const raw of devices) {
    const formatted = withFormattedListingFields(raw);
    if (type !== "all" && formatted.deviceType !== type) continue;
    if (isExcludedDevice(
      `${formatted.brand_name} ${formatted.model_name}`,
      formatted.slug,
      formatted.os_and_ui,
      formatted.display_size_inches
    )) {
      continue;
    }
    const isFromHomepage = homepageLatestSlugs?.has(formatted.slug) ?? false;
    if (!isFromHomepage && !isValidLatestDevice(formatted)) continue;
    if (!deduped.has(formatted.slug)) {
      deduped.set(formatted.slug, formatted);
    }
  }
  const allEntries = [...deduped.values()].map((device, fallbackIdx) => ({
    device,
    sortDate: releaseDateToSortableInt(device),
    isFromHomepage: homepageLatestSlugs?.has(device.slug) ?? false,
    sourceIdx: sourceOrder?.get(device.slug) ?? Number.MAX_SAFE_INTEGER - 1e4 + fallbackIdx
  }));
  const dated = allEntries.filter((entry) => entry.sortDate > 0).sort((a, b) => {
    if (b.sortDate !== a.sortDate) {
      return b.sortDate - a.sortDate;
    }
    return a.sourceIdx - b.sourceIdx;
  });
  const undatedHomepage = allEntries.filter((entry) => entry.sortDate === 0 && entry.isFromHomepage).sort((a, b) => a.sourceIdx - b.sourceIdx);
  const datedLimit = Math.max(0, 24 - undatedHomepage.length);
  return [...dated.slice(0, datedLimit), ...undatedHomepage].map((entry) => entry.device);
}
async function getLatestDevices(countryCode, type = "all") {
  const cacheKey = `latest:${type}`;
  const result = await cacheService.getOrLoad(
    cacheKey,
    TTL_LIST_SECONDS,
    async () => {
      const rawCandidates = await fetchLatestListing(type);
      const filteredRaw = rawCandidates.filter(
        (s) => (type === "all" || s.deviceType === type) && !isExcludedDevice(s.rawName, s.sourcePath, s.tooltip)
      );
      const sourceOrder = /* @__PURE__ */ new Map();
      const homepageLatestSlugs = /* @__PURE__ */ new Set();
      filteredRaw.forEach((item, index) => {
        if (!sourceOrder.has(item.slug)) {
          sourceOrder.set(item.slug, index);
        }
        if (item.fromHomepageLatest) {
          homepageLatestSlugs.add(item.slug);
        }
      });
      const tooltipTs = (tooltip) => {
        const announcedClause = tooltip.match(/\bAnnounced\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? "";
        const releasedClause = tooltip.match(/\b(?:Released|Exp\.\s*release)\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? "";
        return parseExactReleaseTimestamp(
          announcedClause,
          releasedClause,
          releasedClause ? `Released ${releasedClause}` : ""
        ).timestampMs;
      };
      const sortedCandidates = [...filteredRaw].sort((a, b) => {
        const ha = a.fromHomepageLatest ? 1 : 0;
        const hb = b.fromHomepageLatest ? 1 : 0;
        if (hb !== ha) return hb - ha;
        if (ha === 1 && hb === 1) {
          return (sourceOrder.get(a.slug) ?? 0) - (sourceOrder.get(b.slug) ?? 0);
        }
        const ta = tooltipTs(a.tooltip);
        const tb = tooltipTs(b.tooltip);
        if (tb !== ta) return tb - ta;
        return (sourceOrder.get(a.slug) ?? 0) - (sourceOrder.get(b.slug) ?? 0);
      });
      const instantPool = mapSummariesInstant(sortedCandidates, { isLatest: true });
      if (type === "all") {
        const cachedPhones = cacheService.get("latest:phone")?.value ?? [];
        const cachedTablets = cacheService.get("latest:tablet")?.value ?? [];
        instantPool.push(...cachedPhones, ...cachedTablets);
      }
      const uniquePool = [];
      const seenPool = /* @__PURE__ */ new Set();
      for (const device of instantPool) {
        if (seenPool.has(device.slug)) continue;
        seenPool.add(device.slug);
        uniquePool.push(device);
      }
      const candidatesToHydrate = [];
      const seenHydrate = /* @__PURE__ */ new Set();
      const pushCandidate = (device) => {
        if (candidatesToHydrate.length >= LATEST_HYDRATE_LIMIT) return;
        if (seenHydrate.has(device.slug)) return;
        seenHydrate.add(device.slug);
        candidatesToHydrate.push(device);
      };
      for (const device of uniquePool) {
        if (homepageLatestSlugs.has(device.slug)) pushCandidate(device);
      }
      if (type === "all") {
        let tabletsAdded = 0;
        for (const device of uniquePool) {
          if (device.deviceType === "tablet" && tabletsAdded < 8) {
            pushCandidate(device);
            tabletsAdded++;
          }
        }
      }
      for (const device of uniquePool) {
        pushCandidate(device);
      }
      const hydratedCandidates = await hydrateListingDevices(candidatesToHydrate, {
        concurrency: LISTING_HYDRATE_CONCURRENCY,
        maxTargets: LATEST_HYDRATE_LIMIT,
        deadlineMs: LATEST_HYDRATE_DEADLINE_MS,
        perDeviceTimeoutMs: HYDRATE_DEVICE_TIMEOUT_MS,
        isLatest: true
      });
      const valid = sortAndFilterLatest(
        [...hydratedCandidates, ...instantPool],
        type,
        sourceOrder,
        homepageLatestSlugs
      );
      return valid;
    },
    { shouldCache: (items) => items.length > 0, swr: true }
  );
  return {
    ...result,
    value: result.value.map((d) => applyRegionalNote(withFormattedListingFields(d), countryCode))
  };
}
var CHIPSET_QUERY_RE = /\b(snapdragon|dimensity|mediatek|exynos|tensor|helio|kirin|unisoc|adreno|mali|bionic|apple\s*a\d+|a1[6-9]|a20)\b/i;
function matchAndRankDevices(devices, query) {
  const normalized = query.trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const scored = [];
  for (const device of devices) {
    if (isExcludedDevice(`${device.brand_name} ${device.model_name}`, device.slug, device.os_and_ui)) {
      continue;
    }
    const model = device.model_name.toLowerCase();
    const brand = device.brand_name.toLowerCase();
    const chipset = device.chipset.toLowerCase();
    const cpu = device.cpu_architecture.toLowerCase();
    const gpu = device.gpu.toLowerCase();
    const haystack = `${brand} ${model} ${chipset} ${cpu} ${gpu} ${device.slug} ${device.deviceType}`;
    if (!tokens.every((t) => haystack.includes(t))) continue;
    let score = 0;
    if (model === normalized) score += 100;
    else if (model.startsWith(normalized)) score += 60;
    else if (model.includes(normalized)) score += 40;
    if (chipset.includes(normalized)) score += 35;
    if (brand === normalized || brand.includes(normalized)) score += 20;
    if (device.chipset) score += 5;
    if (device.is_latest) score += 4;
    score += device.release_year * 0.01;
    scored.push({ device, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.device);
}
function collectCachedDevices() {
  const bySlug = /* @__PURE__ */ new Map();
  for (const device of cacheService.valuesWithPrefix("device:")) {
    bySlug.set(device.slug, device);
  }
  for (const device of cacheService.valuesWithPrefix("latest-detail:")) {
    if (!bySlug.has(device.slug)) bySlug.set(device.slug, device);
  }
  for (const list of cacheService.valuesWithPrefix("latest:")) {
    for (const device of list) {
      if (!bySlug.has(device.slug)) bySlug.set(device.slug, device);
    }
  }
  for (const entry of cacheService.valuesWithPrefix("brand:")) {
    const list = Array.isArray(entry) ? entry : entry.items;
    for (const device of list) {
      if (!bySlug.has(device.slug)) bySlug.set(device.slug, device);
    }
  }
  return [...bySlug.values()];
}
async function searchDevices(query, page = 1) {
  const trimmed = query.trim();
  if (!trimmed) {
    return { value: [], cacheStatus: "HIT", storedAtMs: Date.now() };
  }
  const safePage = Math.max(1, Math.floor(page));
  const cacheKey = `search:${trimmed.toLowerCase()}:p${safePage}`;
  return cacheService.getOrLoad(
    cacheKey,
    TTL_SEARCH_SECONDS,
    async () => {
      const inferredBrands = inferBrandSlugsFromQuery(trimmed).slice(0, 2);
      if (inferredBrands.length > 0) {
        await Promise.allSettled(inferredBrands.map((slug) => getDevicesByBrand(slug, 1)));
      }
      let ranked = matchAndRankDevices(collectCachedDevices(), trimmed);
      if (ranked.length < 3) {
        const warmupTasks = [getLatestDevices()];
        if (CHIPSET_QUERY_RE.test(trimmed)) {
          warmupTasks.push(
            getDevicesByBrand("samsung", 1),
            getDevicesByBrand("xiaomi", 1),
            getDevicesByBrand("oneplus", 1)
          );
        } else if (inferredBrands.length === 0) {
          warmupTasks.push(
            getDevicesByBrand("apple", 1),
            getDevicesByBrand("samsung", 1),
            getDevicesByBrand("xiaomi", 1)
          );
        }
        await Promise.allSettled(warmupTasks);
        ranked = matchAndRankDevices(collectCachedDevices(), trimmed);
      }
      const start = (safePage - 1) * PAGE_SIZE;
      return ranked.slice(start, start + PAGE_SIZE).map((d) => withFormattedListingFields(d));
    },
    { shouldCache: (items) => items.length > 0, swr: true }
  );
}
async function getDeviceDetail(slug, countryCode) {
  const normalized = hrefToSlug(slug);
  const key = `device:${normalized}`;
  const result = await cacheService.getOrLoad(
    key,
    TTL_DEVICE_SECONDS,
    async () => {
      const detailed = await fetchDeviceBySlug(normalized);
      cacheExactDateFromDevice(detailed);
      return detailed;
    },
    { swr: true }
  );
  cacheExactDateFromDevice(result.value);
  return {
    ...result,
    value: applyRegionalNote(withFormattedListingFields(result.value), countryCode)
  };
}

// src/routes/api.ts
var apiRouter = new Hono();
var LISTING_CACHE_CONTROL = "public, s-maxage=1800, stale-while-revalidate=86400";
function cdnCacheHeader(maxAgeSec, swrSec) {
  return `public, max-age=60, s-maxage=${maxAgeSec}, stale-while-revalidate=${swrSec}`;
}
apiRouter.get("/privacy", (c) => {
  c.header("Cache-Control", "public, max-age=3600, s-maxage=86400");
  return c.html(renderPrivacyPolicyHtml());
});
apiRouter.get("/brands", async (c) => {
  const result = await getAllBrands();
  c.header("Cache-Control", LISTING_CACHE_CONTROL);
  c.header("X-Cache", result.cacheStatus);
  const payload = {
    status: true,
    data: result.value,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== "MISS"
  };
  return c.json(payload);
});
apiRouter.get("/brands/:slug", async (c) => {
  const slug = c.req.param("slug");
  const pageParam = Number.parseInt(c.req.query("page") ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const country = c.req.query("country");
  const result = await getDevicesByBrand(slug, page, country);
  c.header("Cache-Control", LISTING_CACHE_CONTROL);
  c.header("X-Cache", result.cacheStatus);
  const payload = {
    status: true,
    data: result.value.items,
    brand: slug.toLowerCase(),
    page: result.value.page,
    currentPage: result.value.currentPage,
    totalPages: result.value.totalPages,
    hasNextPage: result.value.hasNextPage,
    total: result.value.items.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== "MISS"
  };
  return c.json(payload);
});
apiRouter.get("/latest", async (c) => {
  const country = c.req.query("country");
  const rawType = (c.req.query("type") ?? "all").trim().toLowerCase();
  const type = rawType === "phone" || rawType === "tablet" ? rawType : "all";
  const result = await getLatestDevices(country, type);
  c.header("Cache-Control", LISTING_CACHE_CONTROL);
  c.header("X-Cache", result.cacheStatus);
  const payload = {
    status: true,
    data: result.value,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== "MISS"
  };
  return c.json(payload);
});
apiRouter.get("/search", async (c) => {
  const query = (c.req.query("query") ?? c.req.query("q") ?? "").trim();
  const pageParam = Number.parseInt(c.req.query("page") ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  if (!query) {
    const emptyPayload = {
      status: true,
      data: [],
      page,
      total: 0,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      timestamp_ms: Date.now(),
      cached: false
    };
    c.header("Cache-Control", "no-store");
    return c.json(emptyPayload);
  }
  const result = await searchDevices(query, page);
  c.header("Cache-Control", cdnCacheHeader(TTL_SEARCH_SECONDS, TTL_LIST_SECONDS));
  c.header("X-Cache", result.cacheStatus);
  const payload = {
    status: true,
    data: result.value,
    page,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== "MISS"
  };
  return c.json(payload);
});
apiRouter.get("/devices/:slug", async (c) => {
  const slug = c.req.param("slug");
  const country = c.req.query("country");
  const result = await getDeviceDetail(slug, country);
  c.header("Cache-Control", cdnCacheHeader(TTL_DEVICE_SECONDS, 604800));
  c.header("X-Cache", result.cacheStatus);
  const payload = {
    status: true,
    data: result.value,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== "MISS"
  };
  return c.json(payload);
});

// src/createApp.ts
var app = new Hono2();
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "HEAD", "OPTIONS"],
    allowHeaders: ["Content-Type", "Accept"],
    maxAge: 86400
  })
);
app.get("/", (c) => {
  return c.json({
    status: true,
    service: "TechCoreX-API",
    version: "1.0.0",
    brands_supported: BRANDS.length,
    prefixes: ["/api/v1", "/v1"],
    endpoints: [
      "GET /api/v1/brands",
      "GET /api/v1/brands/:slug?page=1&country=US",
      "GET /api/v1/latest?type=all|phone|tablet&country=US",
      "GET /api/v1/search?q={query} (alias: ?query={query})",
      "GET /api/v1/devices/:slug?country=US",
      "GET /privacy (alias: GET /api/v1/privacy)",
      "GET /health"
    ]
  });
});
app.get("/health", (c) => {
  c.header("Cache-Control", "no-store");
  return c.json({
    status: "ok",
    uptime_seconds: Math.round(process.uptime()),
    brands_count: BRANDS.length,
    cache: cacheService.stats(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/privacy", (c) => {
  c.header("Cache-Control", "public, max-age=3600, s-maxage=86400");
  return c.html(renderPrivacyPolicyHtml());
});
app.route("/api/v1", apiRouter);
app.route("/v1", apiRouter);
app.notFound((c) => {
  return c.json(
    {
      status: false,
      error: `Route not found: ${c.req.method} ${c.req.path}`,
      data: null
    },
    404
  );
});
app.onError((err, c) => {
  if (err instanceof UpstreamError) {
    const httpStatus = err.statusCode === 404 || err.statusCode === 429 || err.statusCode === 504 ? err.statusCode : 502;
    return c.json(
      {
        status: false,
        error: err.message,
        data: null
      },
      httpStatus
    );
  }
  console.error("[TechCoreX-API] Unhandled error:", err);
  return c.json(
    {
      status: false,
      error: "Internal server error",
      data: null
    },
    500
  );
});

// src/vercel.ts
var vercel_default = handle(app);
export {
  vercel_default as default
};
