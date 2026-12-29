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
    defaultCount: 1,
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
    defaultCount: 3,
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
    defaultCount: 2,
    gsmarenaPath: "asus-phones-46.php",
    gsmarenaMakerName: "asus",
    stripPrefixPattern: /^asus\s+/i
  },
  {
    slug: "black-shark",
    name: "Black Shark",
    accentHex: "#10B981",
    cameraStyle: 0,
    countryOrigin: "CN",
    defaultCount: 1,
    parentBrandSlug: "xiaomi",
    gsmarenaPath: "xiaomi-phones-80.php",
    gsmarenaMakerName: "xiaomi",
    includePattern: /\bblack\s*shark\b/i,
    stripPrefixPattern: /^xiaomi\s+/i
  },
  {
    slug: "blackview",
    name: "Blackview",
    accentHex: "#64748B",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 2,
    gsmarenaPath: "google-phones-107.php",
    gsmarenaMakerName: "google",
    stripPrefixPattern: /^google\s+/i
  },
  {
    slug: "hmd",
    name: "HMD",
    accentHex: "#EC4899",
    cameraStyle: 0,
    countryOrigin: "FI",
    defaultCount: 1,
    gsmarenaPath: "hmd-phones-133.php",
    gsmarenaMakerName: "hmd",
    stripPrefixPattern: /^hmd\s+/i
  },
  {
    slug: "honor",
    name: "Honor",
    accentHex: "#38BDF8",
    cameraStyle: 1,
    countryOrigin: "CN",
    defaultCount: 2,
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
    defaultCount: 1,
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
    defaultCount: 2,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 2,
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
    defaultCount: 1,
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
    defaultCount: 2,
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
    defaultCount: 1,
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
    defaultCount: 2,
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
    defaultCount: 2,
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
    defaultCount: 2,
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
    defaultCount: 2,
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
    defaultCount: 1,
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
    defaultCount: 2,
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
    defaultCount: 3,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 1,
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
    defaultCount: 2,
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
    defaultCount: 2,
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
    defaultCount: 1,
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
    if (hinted && !hinted.parentBrandSlug) {
      return hinted;
    }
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

// src/routes/api.ts
import { Hono } from "hono";

// src/services/cache.ts
import NodeCache from "node-cache";
var TTL_LIST_SECONDS = 6 * 60 * 60;
var TTL_SEARCH_SECONDS = 60 * 60;
var TTL_DEVICE_SECONDS = 24 * 60 * 60;
var TTL_MAKERS_SECONDS = 24 * 60 * 60;
var MAX_STALE_ENTRIES = 1e3;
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
  /**
   * Resolves a cache key using node-cache + single-flight request coalescing +
   * stale fallback on upstream errors.
   */
  async getOrLoad(key, ttlSeconds, loader, options) {
    const cached = this.get(key);
    if (cached) {
      return {
        value: cached.value,
        cacheStatus: "HIT",
        storedAtMs: cached.storedAtMs
      };
    }
    const existingPromise = this.inFlight.get(key);
    if (existingPromise) {
      const entry = await existingPromise;
      return {
        value: entry.value,
        cacheStatus: "HIT",
        storedAtMs: entry.storedAtMs
      };
    }
    const loadPromise = (async () => {
      const value = await loader();
      const shouldCache = options?.shouldCache ? options.shouldCache(value) : true;
      if (shouldCache) {
        return this.set(key, value, ttlSeconds);
      }
      return { value, storedAtMs: Date.now() };
    })();
    this.inFlight.set(key, loadPromise);
    try {
      const entry = await loadPromise;
      return {
        value: entry.value,
        cacheStatus: "MISS",
        storedAtMs: entry.storedAtMs
      };
    } catch (error) {
      const stale = this.getStale(key);
      if (stale) {
        return {
          value: stale.value,
          cacheStatus: "STALE",
          storedAtMs: stale.storedAtMs
        };
      }
      throw error;
    } finally {
      this.inFlight.delete(key);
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
      hits: raw.hits,
      misses: raw.misses
    };
  }
};
var cacheService = new CacheService();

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
var DEFAULT_TIMEOUT_MS = 8e3;
var DEFAULT_MAX_RETRIES = 1;
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function isBlockedHtml(html) {
  const snippet = html.slice(0, 4e3).toLowerCase();
  return snippet.includes("just a moment...") || snippet.includes("cf-browser-verification") || snippet.includes("too many requests") || snippet.includes("captcha-delivery") || snippet.includes("turnstile");
}
async function fetchHtml(url, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get(url, {
        timeout: timeoutMs,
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
          throw new UpstreamError("Upstream anti-bot challenge detected", 429, false);
        }
        return body;
      }
      if (status === 404) {
        throw new UpstreamError(`Resource not found upstream (${url})`, 404, false);
      }
      if (status === 429) {
        const retryAfterHeader = response.headers["retry-after"];
        const retryAfterSec = retryAfterHeader ? Number(retryAfterHeader) : NaN;
        if (attempt < maxRetries && Number.isFinite(retryAfterSec) && retryAfterSec <= 2) {
          await sleep(retryAfterSec * 1e3 + 150);
          continue;
        }
        throw new UpstreamError("Upstream rate limit exceeded (HTTP 429)", 429, false);
      }
      if (status >= 500 && status < 600) {
        lastError = new UpstreamError(`Upstream server error (HTTP ${status})`, 502, true);
        if (attempt < maxRetries) {
          await sleep(250 + Math.floor(Math.random() * 250));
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
        continue;
      }
      const axiosErr = error;
      const code = axiosErr.code ?? "";
      const isTimeout = code === "ECONNABORTED" || code === "ETIMEDOUT";
      lastError = new UpstreamError(
        isTimeout ? `Upstream request timed out after ${timeoutMs}ms` : `Upstream network error: ${axiosErr.message}`,
        isTimeout ? 504 : 502,
        true
      );
      if (attempt < maxRetries) {
        await sleep(200 + Math.floor(Math.random() * 250));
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
function parseReleaseYear(yearText, statusText) {
  const yearMatch = yearText.match(/\b(20\d{2}|199\d)\b/) ?? statusText.match(/\b(20\d{2}|199\d)\b/);
  if (yearMatch) return Number(yearMatch[1]);
  return (/* @__PURE__ */ new Date()).getUTCFullYear();
}
function parseAnnouncedDate(yearText, statusText) {
  const cleaned = cleanText(yearText);
  if (cleaned) {
    const match = cleaned.match(/\b(20\d{2}|199\d)(?:,\s*([A-Za-z]+\s*\d{0,2}|Q[1-4]))?/);
    if (match) {
      return match[2] ? `${match[2].trim()} ${match[1]}` : match[1];
    }
    return cleaned;
  }
  const relMatch = statusText.match(/released\s+(20\d{2}(?:,\s*[A-Za-z]+\s*\d{0,2})?)/i);
  if (relMatch) return cleanText(relMatch[1]);
  return "";
}
function parseDeviceStatus(statusText) {
  const lower = statusText.toLowerCase();
  if (lower.includes("rumored") || lower.includes("cancelled")) return "rumored";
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
function parseIpRating(bodyOther, build) {
  const combined = `${bodyOther} ${build}`;
  const match = combined.match(/\b(IP\d{2}[A-Z]?)\b/i);
  return match ? match[1].toUpperCase() : "";
}
function parseMaxRamGb(internalMemory) {
  const matches = [...internalMemory.matchAll(/\b(\d{1,2})\s*GB\s*RAM\b/gi)];
  if (matches.length === 0) return 0;
  return Math.max(...matches.map((m) => Number.parseInt(m[1], 10)));
}
function parseStorageType(internalMemory, memoryOther) {
  const combined = `${internalMemory} ${memoryOther}`;
  const match = combined.match(/\b(NVMe|UFS\s*\d(?:\.\d)?|eMMC\s*\d(?:\.\d)?)\b/i);
  return match ? cleanText(match[1]) : "";
}
function parsePrimaryMp(cameraText) {
  const matches = [...cameraText.matchAll(/\b(\d{1,3})\s*MP\b/gi)];
  if (matches.length === 0) return 0;
  return Number.parseInt(matches[0][1], 10);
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
function parseYesNo(text) {
  const lower = text.trim().toLowerCase();
  if (!lower || lower === "no" || lower.startsWith("no,")) return false;
  return lower.startsWith("yes") || lower.includes("stereo") || lower.length > 0;
}
function computePerformanceScore(input) {
  const chip = input.chipset.toLowerCase();
  let score = 620;
  if (/(snapdragon 8 elite|a19 pro|dimensity 9500|dimensity 9400|m4|m5)/.test(chip)) {
    score = 945;
  } else if (/(a18 pro|snapdragon 8 gen 3|dimensity 9300|exynos 2500|tensor g5)/.test(chip)) {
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
function parseDeviceDetailHtml(html, slug, options) {
  const $ = loadHtml(html);
  const rawTitle = cleanText($("h1.specs-phone-name-title").first().text());
  if (!rawTitle) return null;
  const brand = resolveSupportedBrand(rawTitle, options?.hintBrandSlug);
  if (!brand) return null;
  const modelName = normalizeModelName(rawTitle, brand);
  const imageUrl = cleanText($(".specs-photo-main img").first().attr("src")) || null;
  const specByAttr = /* @__PURE__ */ new Map();
  const specByLabel = /* @__PURE__ */ new Map();
  $("#specs-list table tr").each((_, row) => {
    const $row = $(row);
    const label = cleanText($row.find("td.ttl").first().text()).toLowerCase();
    const $nfo = $row.find("td.nfo").first();
    if ($nfo.length === 0) return;
    const valueHtml = ($nfo.html() ?? "").replace(/<br\s*\/?>/gi, ", ");
    const valueText = cleanText(loadHtml(`<div>${valueHtml}</div>`)("div").text());
    const dataSpec = cleanText($nfo.attr("data-spec")).toLowerCase();
    if (dataSpec && !specByAttr.has(dataSpec)) {
      specByAttr.set(dataSpec, valueText);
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
  const yearText = getSpec(["year"], ["announced"]);
  const statusText = getSpec(["status"], ["status"]);
  const releaseYear = parseReleaseYear(yearText, statusText);
  const announcedDate = parseAnnouncedDate(yearText, statusText);
  const status = parseDeviceStatus(statusText);
  const bands2G = getSpec(["net2g"], ["2g bands"]);
  const bands3G = getSpec(["net3g"], ["3g bands"]);
  const bands4G = getSpec(["net4g"], ["4g bands"]);
  const bands5G = getSpec(["net5g"], ["5g bands"]) || "No";
  const dimensions = getSpec(["dimensions"], ["dimensions"]);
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
  const osAndUi = getSpec(["os"], ["os"]);
  const chipset = getSpec(["chipset"], ["chipset"]);
  const cpuArchitecture = getSpec(["cpu"], ["cpu"]);
  const gpu = getSpec(["gpu"], ["gpu"]);
  const cardSlot = getSpec(["memoryslot"], ["card slot"]) || "No";
  const memoryVariants = getSpec(["internalmemory"], ["internal"]);
  const memoryOther = getSpec(["memoryother"]);
  const maxRamGb = parseMaxRamGb(memoryVariants);
  const storageType = parseStorageType(memoryVariants, memoryOther);
  const mainCameras = getSpec(["cam1modules"], ["single", "dual", "triple", "quad", "penta"]);
  const mainCameraMp = parsePrimaryMp(mainCameras);
  const mainVideo = getSpec(["cam1video"], ["video"]);
  const selfieCamera = getSpec(["cam2modules"]);
  const selfieCameraMp = parsePrimaryMp(selfieCamera);
  const selfieVideo = getSpec(["cam2video"]);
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
  const sensors = getSpec(["sensors"], ["sensors"]);
  const fingerprint = parseFingerprint(sensors);
  const batteryDesc = getSpec(["batdescription1"], ["type"]);
  const batteryMah = parseFirstInt(batteryDesc, /(\d{3,5})\s*mAh/i);
  const batteryType = parseBatteryType(batteryDesc);
  const chargingText = getSpec(["charging"], ["charging"]);
  const wiredChargingW = parseWiredChargingW(chargingText);
  const wirelessChargingW = parseWirelessChargingW(chargingText);
  const reverseCharging = parseReverseCharging(chargingText);
  const currentYear = (/* @__PURE__ */ new Date()).getUTCFullYear();
  const isLatest = options?.isLatest ?? releaseYear >= currentYear - 1;
  const performanceScore = computePerformanceScore({
    chipset,
    maxRamGb,
    refreshRateHz,
    releaseYear
  });
  return {
    slug,
    brand_slug: brand.slug,
    brand_name: brand.name,
    model_name: modelName,
    release_year: releaseYear,
    announced_date: announcedDate,
    status,
    is_latest: isLatest,
    image_url: imageUrl,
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
    max_ram_gb: maxRamGb,
    storage_type: storageType,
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
    regional_variant_note: options?.regionalVariantNote || "Global"
  };
}
function buildSummaryDeviceDto(summary, options) {
  const tip = summary.tooltip || "";
  const announcedMatch = tip.match(/Announced\s+([A-Za-z]+\s+\d{4})/i);
  const announcedDate = announcedMatch ? cleanText(announcedMatch[1]) : "";
  const releaseYear = parseReleaseYear(announcedDate, tip);
  const displaySizeInches = parseFirstFloat(tip, /(\d+(?:\.\d+)?)[″"]\s*display/i);
  const chipsetMatch = tip.match(/display,\s*([^,]+?)\s+chipset/i);
  const chipset = chipsetMatch ? cleanText(chipsetMatch[1]) : "";
  const batteryMah = parseFirstInt(tip, /(\d{3,5})\s*mAh\s+battery/i);
  const maxRamGb = parseFirstInt(tip, /(\d{1,2})\s*GB\s*RAM/i);
  const storageMatch = tip.match(/(\d{2,4}\s*GB|\d\s*TB)\s+storage/i);
  const memoryVariants = storageMatch ? `${maxRamGb > 0 ? `${maxRamGb}GB / ` : ""}${cleanText(storageMatch[1])}` : "";
  const isUpcoming = /exp\.\s*release|coming\s*soon|announced/i.test(tip) && !/released/i.test(tip);
  return {
    slug: summary.slug,
    brand_slug: summary.brandSlug,
    brand_name: summary.brandName,
    model_name: summary.modelName,
    release_year: releaseYear,
    announced_date: announcedDate,
    status: isUpcoming ? "upcoming" : "available",
    is_latest: options?.isLatest ?? false,
    image_url: summary.imageUrl,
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
function parseDeviceList($, selector, hintBrandSlug, requiredBrand) {
  const results = [];
  const seenSlugs = /* @__PURE__ */ new Set();
  $(selector).each((_, el) => {
    const $a = $(el);
    const href = ($a.attr("href") ?? "").trim();
    if (!href || !href.endsWith(".php") || href.includes("-phones-")) return;
    const $img = $a.find("img").first();
    const imageUrl = ($img.attr("src") ?? "").trim() || null;
    const tooltip = ($img.attr("title") ?? "").trim();
    const $label = $a.find("strong span, span").first();
    const rawHtml = ($label.length ? $label.html() : $a.html()) ?? "";
    const rawName = loadHtml2(`<div>${rawHtml.replace(/<br\s*\/?>/gi, " ")}</div>`)("div").text().replace(/\s+/g, " ").trim();
    if (!rawName) return;
    const hintBrand = requiredBrand ?? (hintBrandSlug ? BRANDS.find((b) => b.slug === hintBrandSlug) : void 0);
    const effectiveRawName = hintBrand && !rawName.toLowerCase().startsWith(hintBrand.gsmarenaMakerName.toLowerCase()) ? `${hintBrand.parentBrandSlug ? hintBrand.gsmarenaMakerName : hintBrand.name} ${rawName}` : rawName;
    if (requiredBrand && !matchesBrandRule(requiredBrand, effectiveRawName)) {
      return;
    }
    const resolvedBrand = requiredBrand ?? resolveSupportedBrand(effectiveRawName, hintBrandSlug);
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
      accentHex: resolvedBrand.accentHex,
      cameraStyle: resolvedBrand.cameraStyle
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
async function resolveBrandPath(brand) {
  try {
    const makers = await fetchMakersDirectory();
    const match = makers[brand.gsmarenaMakerName.toLowerCase()];
    if (match?.path) return match.path;
  } catch {
  }
  return brand.gsmarenaPath;
}
function buildPageUrl(basePath, page) {
  if (page <= 1) return `${BASE_URL}/${basePath}`;
  const match = basePath.match(/^([a-z0-9_-]+)-phones-(\d+)\.php$/i);
  if (match) {
    return `${BASE_URL}/${match[1]}-phones-f-${match[2]}-0-p${page}.php`;
  }
  return `${BASE_URL}/${basePath}`;
}
async function fetchBrandListing(brand, page, pageSize = 20) {
  const basePath = await resolveBrandPath(brand);
  const needsFiltering = Boolean(brand.includePattern || brand.excludePattern);
  if (!needsFiltering) {
    const url = buildPageUrl(basePath, page);
    const html = await fetchHtml(url, { referer: `${BASE_URL}/makers.php3` });
    const $ = loadHtml2(html);
    const items = parseDeviceList($, ".makers ul li a", brand.slug, brand);
    const hasNextPage2 = $('.nav-pages a.prevnextbutton[title="Next page"], .nav-pages a:contains("Next")').length > 0;
    return { items, hasNextPage: hasNextPage2 };
  }
  const collected = [];
  const seen = /* @__PURE__ */ new Set();
  const targetCount = page * pageSize;
  const maxUpstreamPages = Math.min(page + 4, 8);
  let hasNextPage = false;
  for (let upstreamPage = 1; upstreamPage <= maxUpstreamPages; upstreamPage++) {
    const url = buildPageUrl(basePath, upstreamPage);
    let html;
    try {
      html = await fetchHtml(url, { referer: `${BASE_URL}/makers.php3` });
    } catch (error) {
      if (upstreamPage === 1) throw error;
      break;
    }
    const $ = loadHtml2(html);
    const pageItems = parseDeviceList($, ".makers ul li a", brand.parentBrandSlug ?? brand.slug, brand);
    for (const item of pageItems) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        collected.push(item);
      }
    }
    hasNextPage = $('.nav-pages a.prevnextbutton[title="Next page"], .nav-pages a:contains("Next")').length > 0;
    if (collected.length >= targetCount || !hasNextPage) {
      break;
    }
  }
  const start = (page - 1) * pageSize;
  return {
    items: collected.slice(start, start + pageSize),
    hasNextPage: collected.length > start + pageSize || hasNextPage
  };
}
async function fetchLatestListing() {
  const seen = /* @__PURE__ */ new Set();
  const combined = [];
  const pushUnique = (list) => {
    for (const item of list) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        combined.push(item);
      }
    }
  };
  const homeHtml = await fetchHtml(`${BASE_URL}/`, { referer: `${BASE_URL}/` });
  const $home = loadHtml2(homeHtml);
  pushUnique(parseDeviceList($home, ".module-latest a.module-phones-link"));
  pushUnique(parseDeviceList($home, ".module-phones a.module-phones-link"));
  if (combined.length < 15) {
    try {
      const resultsHtml = await fetchHtml(`${BASE_URL}/results.php3`, {
        referer: `${BASE_URL}/`
      });
      const $results = loadHtml2(resultsHtml);
      pushUnique(parseDeviceList($results, ".makers ul li a"));
    } catch {
    }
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
    [/\b(iphone|airpods|ios)\b/i, "apple"],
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
    maxRetries: 0
  });
  const parsed = parseDeviceDetailHtml(html, normalizedSlug, {
    hintBrandSlug: options?.hintBrandSlug
  });
  if (!parsed) {
    throw new UpstreamError(`Could not parse device specifications for "${slug}"`, 502, false);
  }
  return parsed;
}

// src/services/deviceService.ts
var ENRICH_BUDGET_MS = 9e3;
var ENRICH_CONCURRENCY = 4;
var LATEST_ENRICH_LIMIT = 12;
var BRAND_ENRICH_LIMIT = 10;
var PAGE_SIZE = 20;
function applyRegionalNote(device, countryCode) {
  const note = resolveRegionalNote(countryCode);
  if (device.regional_variant_note === note) return device;
  return { ...device, regional_variant_note: note };
}
async function enrichSummaries(summaries, options) {
  const budgetMs = options.budgetMs ?? ENRICH_BUDGET_MS;
  const targets = summaries.slice(0, options.enrichLimit);
  const rest = summaries.slice(options.enrichLimit);
  const enrichedTargets = await runWithConcurrency(
    targets,
    ENRICH_CONCURRENCY,
    budgetMs,
    async (summary, remainingMs) => {
      const result = await cacheService.getOrLoad(
        `device:${summary.slug}`,
        TTL_DEVICE_SECONDS,
        () => fetchDeviceBySlug(summary.slug, {
          hintBrandSlug: summary.brandSlug,
          timeoutMs: Math.max(1500, Math.min(4500, remainingMs - 200))
        })
      );
      return options.isLatest !== void 0 ? { ...result.value, is_latest: options.isLatest } : result.value;
    }
  );
  const merged = targets.map((summary, idx) => {
    const detailed = enrichedTargets[idx];
    if (detailed) return detailed;
    return buildSummaryDeviceDto(summary, { isLatest: options.isLatest });
  });
  for (const summary of rest) {
    const cached = cacheService.get(`device:${summary.slug}`);
    if (cached) {
      merged.push(
        options.isLatest !== void 0 ? { ...cached.value, is_latest: options.isLatest } : cached.value
      );
    } else {
      merged.push(buildSummaryDeviceDto(summary, { isLatest: options.isLatest }));
    }
  }
  return merged;
}
async function getAllBrands() {
  return cacheService.getOrLoad("brands:all", TTL_LIST_SECONDS, async () => {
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
  });
}
async function getDevicesByBrand(brandSlug, page = 1, countryCode) {
  const brand = getBrandBySlug(brandSlug);
  if (!brand) {
    throw new UpstreamError(`Brand "${brandSlug}" is not in the 40 supported brands`, 404, false);
  }
  const safePage = Math.max(1, Math.floor(page));
  const result = await cacheService.getOrLoad(
    `brand:${brand.slug}:p${safePage}`,
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchBrandListing(brand, safePage, PAGE_SIZE);
      return enrichSummaries(listing.items, {
        enrichLimit: safePage === 1 ? BRAND_ENRICH_LIMIT : 4,
        budgetMs: ENRICH_BUDGET_MS
      });
    },
    { shouldCache: (items) => items.length > 0 }
  );
  return {
    ...result,
    value: result.value.map((d) => applyRegionalNote(d, countryCode))
  };
}
async function getLatestDevices(countryCode) {
  const result = await cacheService.getOrLoad(
    "latest:all",
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchLatestListing();
      return enrichSummaries(listing.slice(0, 24), {
        isLatest: true,
        enrichLimit: LATEST_ENRICH_LIMIT,
        budgetMs: ENRICH_BUDGET_MS
      });
    },
    { shouldCache: (items) => items.length > 0 }
  );
  return {
    ...result,
    value: result.value.map((d) => applyRegionalNote(d, countryCode))
  };
}
var CHIPSET_QUERY_RE = /\b(snapdragon|dimensity|mediatek|exynos|tensor|helio|kirin|unisoc|adreno|mali|bionic|apple\s*a\d+|a1[6-9]|a20)\b/i;
function matchAndRankDevices(devices, query) {
  const normalized = query.trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const scored = [];
  for (const device of devices) {
    const model = device.model_name.toLowerCase();
    const brand = device.brand_name.toLowerCase();
    const chipset = device.chipset.toLowerCase();
    const cpu = device.cpu_architecture.toLowerCase();
    const gpu = device.gpu.toLowerCase();
    const haystack = `${brand} ${model} ${chipset} ${cpu} ${gpu} ${device.slug}`;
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
  for (const list of cacheService.valuesWithPrefix("latest:")) {
    for (const device of list) {
      if (!bySlug.has(device.slug)) bySlug.set(device.slug, device);
    }
  }
  for (const list of cacheService.valuesWithPrefix("brand:")) {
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
        await Promise.allSettled(
          inferredBrands.map((slug) => getDevicesByBrand(slug, 1))
        );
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
      return ranked.slice(start, start + PAGE_SIZE);
    },
    { shouldCache: (items) => items.length > 0 }
  );
}
async function getDeviceDetail(slug, countryCode) {
  const normalized = hrefToSlug(slug);
  const key = `device:${normalized}`;
  const result = await cacheService.getOrLoad(
    key,
    TTL_DEVICE_SECONDS,
    () => fetchDeviceBySlug(normalized)
  );
  return {
    ...result,
    value: applyRegionalNote(result.value, countryCode)
  };
}

// src/routes/api.ts
var apiRouter = new Hono();
function cdnCacheHeader(maxAgeSec, swrSec) {
  return `public, max-age=60, s-maxage=${maxAgeSec}, stale-while-revalidate=${swrSec}`;
}
apiRouter.get("/brands", async (c) => {
  const result = await getAllBrands();
  c.header("Cache-Control", cdnCacheHeader(TTL_LIST_SECONDS, 86400));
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
  c.header("Cache-Control", cdnCacheHeader(TTL_LIST_SECONDS, 86400));
  c.header("X-Cache", result.cacheStatus);
  const payload = {
    status: true,
    data: result.value,
    brand: slug.toLowerCase(),
    page,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== "MISS"
  };
  return c.json(payload);
});
apiRouter.get("/latest", async (c) => {
  const country = c.req.query("country");
  const result = await getLatestDevices(country);
  c.header("Cache-Control", cdnCacheHeader(TTL_LIST_SECONDS, 86400));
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
      "GET /api/v1/latest?country=US",
      "GET /api/v1/search?q={query} (alias: ?query={query})",
      "GET /api/v1/devices/:slug?country=US",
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
