import type { BrandDto } from '../types/dto.js';

export interface BrandDefinition {
  slug: string;
  name: string;
  accentHex: string;
  cameraStyle: number;
  countryOrigin: string;
  /** Default fallback count when upstream makers list is unavailable. */
  defaultCount: number;
  /** Parent brand slug if this brand is a sub-brand normalized from a parent listing. */
  parentBrandSlug?: string;
  /** Default GSMArena maker listing path (refreshed dynamically via makers.php3). */
  gsmarenaPath: string;
  /** Maker lookup key in GSMArena makers.php3. */
  gsmarenaMakerName: string;
  /** Include only matching models (for sub-brands). */
  includePattern?: RegExp;
  /** Exclude matching models (for parent brands so sub-brands are not duplicated). */
  excludePattern?: RegExp;
  /** Prefix regex to strip redundant brand name when formatting modelName. */
  stripPrefixPattern?: RegExp;
}

const RAW_BRANDS: BrandDefinition[] = [
  {
    slug: 'alcatel',
    name: 'Alcatel',
    accentHex: '#0EA5E9',
    cameraStyle: 0,
    countryOrigin: 'FR',
    defaultCount: 414,
    gsmarenaPath: 'alcatel-phones-5.php',
    gsmarenaMakerName: 'alcatel',
    stripPrefixPattern: /^alcatel\s+/i,
  },
  {
    slug: 'apple',
    name: 'Apple',
    accentHex: '#94A3B8',
    cameraStyle: 0,
    countryOrigin: 'US',
    defaultCount: 154,
    gsmarenaPath: 'apple-phones-48.php',
    gsmarenaMakerName: 'apple',
    stripPrefixPattern: /^apple\s+/i,
  },
  {
    slug: 'asus',
    name: 'ASUS',
    accentHex: '#3B82F6',
    cameraStyle: 3,
    countryOrigin: 'TW',
    defaultCount: 208,
    gsmarenaPath: 'asus-phones-46.php',
    gsmarenaMakerName: 'asus',
    stripPrefixPattern: /^asus\s+/i,
  },
  {
    slug: 'blackview',
    name: 'Blackview',
    accentHex: '#64748B',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 141,
    gsmarenaPath: 'blackview-phones-116.php',
    gsmarenaMakerName: 'blackview',
    stripPrefixPattern: /^blackview\s+/i,
  },
  {
    slug: 'blu',
    name: 'BLU',
    accentHex: '#2563EB',
    cameraStyle: 0,
    countryOrigin: 'US',
    defaultCount: 369,
    gsmarenaPath: 'blu-phones-67.php',
    gsmarenaMakerName: 'blu',
    stripPrefixPattern: /^blu\s+/i,
  },
  {
    slug: 'doogee',
    name: 'Doogee',
    accentHex: '#F59E0B',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 162,
    gsmarenaPath: 'doogee-phones-129.php',
    gsmarenaMakerName: 'doogee',
    stripPrefixPattern: /^doogee\s+/i,
  },
  {
    slug: 'fairphone',
    name: 'Fairphone',
    accentHex: '#22C55E',
    cameraStyle: 0,
    countryOrigin: 'NL',
    defaultCount: 6,
    gsmarenaPath: 'fairphone-phones-127.php',
    gsmarenaMakerName: 'fairphone',
    stripPrefixPattern: /^fairphone\s+(?=\d)/i,
  },
  {
    slug: 'google',
    name: 'Google',
    accentHex: '#38BDF8',
    cameraStyle: 2,
    countryOrigin: 'US',
    defaultCount: 46,
    gsmarenaPath: 'google-phones-107.php',
    gsmarenaMakerName: 'google',
    stripPrefixPattern: /^google\s+/i,
  },
  {
    slug: 'honor',
    name: 'Honor',
    accentHex: '#38BDF8',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 365,
    gsmarenaPath: 'honor-phones-121.php',
    gsmarenaMakerName: 'honor',
    stripPrefixPattern: /^honor\s+/i,
  },
  {
    slug: 'htc',
    name: 'HTC',
    accentHex: '#14B8A6',
    cameraStyle: 3,
    countryOrigin: 'TW',
    defaultCount: 297,
    gsmarenaPath: 'htc-phones-45.php',
    gsmarenaMakerName: 'htc',
    stripPrefixPattern: /^htc\s+/i,
  },
  {
    slug: 'huawei',
    name: 'Huawei',
    accentHex: '#EF4444',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 560,
    gsmarenaPath: 'huawei-phones-58.php',
    gsmarenaMakerName: 'huawei',
    stripPrefixPattern: /^huawei\s+/i,
  },
  {
    slug: 'infinix',
    name: 'Infinix',
    accentHex: '#84CC16',
    cameraStyle: 0,
    countryOrigin: 'HK',
    defaultCount: 176,
    gsmarenaPath: 'infinix-phones-119.php',
    gsmarenaMakerName: 'infinix',
    stripPrefixPattern: /^infinix\s+/i,
  },
  {
    slug: 'iqoo',
    name: 'iQOO',
    accentHex: '#F59E0B',
    cameraStyle: 0,
    countryOrigin: 'CN',
    defaultCount: 120,
    parentBrandSlug: 'vivo',
    gsmarenaPath: 'vivo-phones-98.php',
    gsmarenaMakerName: 'vivo',
    includePattern: /\biqoo\b/i,
    stripPrefixPattern: /^vivo\s+/i,
  },
  {
    slug: 'itel',
    name: 'itel',
    accentHex: '#F43F5E',
    cameraStyle: 0,
    countryOrigin: 'HK',
    defaultCount: 77,
    gsmarenaPath: 'itel-phones-131.php',
    gsmarenaMakerName: 'itel',
    stripPrefixPattern: /^itel\s+/i,
  },
  {
    slug: 'lava',
    name: 'Lava',
    accentHex: '#F97316',
    cameraStyle: 1,
    countryOrigin: 'IN',
    defaultCount: 187,
    gsmarenaPath: 'lava-phones-94.php',
    gsmarenaMakerName: 'lava',
    stripPrefixPattern: /^lava\s+/i,
  },
  {
    slug: 'lenovo',
    name: 'Lenovo',
    accentHex: '#EF4444',
    cameraStyle: 0,
    countryOrigin: 'CN',
    defaultCount: 268,
    gsmarenaPath: 'lenovo-phones-73.php',
    gsmarenaMakerName: 'lenovo',
    stripPrefixPattern: /^lenovo\s+/i,
  },
  {
    slug: 'lg',
    name: 'LG',
    accentHex: '#EC4899',
    cameraStyle: 3,
    countryOrigin: 'KR',
    defaultCount: 667,
    gsmarenaPath: 'lg-phones-20.php',
    gsmarenaMakerName: 'lg',
    stripPrefixPattern: /^lg\s+/i,
  },
  {
    slug: 'meizu',
    name: 'Meizu',
    accentHex: '#06B6D4',
    cameraStyle: 3,
    countryOrigin: 'CN',
    defaultCount: 87,
    gsmarenaPath: 'meizu-phones-74.php',
    gsmarenaMakerName: 'meizu',
    stripPrefixPattern: /^meizu\s+/i,
  },
  {
    slug: 'micromax',
    name: 'Micromax',
    accentHex: '#6366F1',
    cameraStyle: 0,
    countryOrigin: 'IN',
    defaultCount: 289,
    gsmarenaPath: 'micromax-phones-66.php',
    gsmarenaMakerName: 'micromax',
    stripPrefixPattern: /^micromax\s+/i,
  },
  {
    slug: 'motorola',
    name: 'Motorola',
    accentHex: '#6366F1',
    cameraStyle: 0,
    countryOrigin: 'US',
    defaultCount: 713,
    gsmarenaPath: 'motorola-phones-4.php',
    gsmarenaMakerName: 'motorola',
    stripPrefixPattern: /^motorola\s+/i,
  },
  {
    slug: 'nokia',
    name: 'Nokia',
    accentHex: '#2563EB',
    cameraStyle: 0,
    countryOrigin: 'FI',
    defaultCount: 599,
    gsmarenaPath: 'nokia-phones-1.php',
    gsmarenaMakerName: 'nokia',
    stripPrefixPattern: /^nokia\s+/i,
  },
  {
    slug: 'nothing',
    name: 'Nothing',
    accentHex: '#CBD5E1',
    cameraStyle: 2,
    countryOrigin: 'GB',
    defaultCount: 17,
    gsmarenaPath: 'nothing-phones-128.php',
    gsmarenaMakerName: 'nothing',
    stripPrefixPattern: /^nothing\s+/i,
  },
  {
    slug: 'nubia',
    name: 'nubia',
    accentHex: '#EF4444',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 110,
    parentBrandSlug: 'zte',
    gsmarenaPath: 'zte-phones-62.php',
    gsmarenaMakerName: 'zte',
    includePattern: /\bnubia\b/i,
    excludePattern: /\bred\s*magic\b/i,
    stripPrefixPattern: /^zte\s+/i,
  },
  {
    slug: 'oneplus',
    name: 'OnePlus',
    accentHex: '#EF4444',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 120,
    gsmarenaPath: 'oneplus-phones-95.php',
    gsmarenaMakerName: 'oneplus',
    stripPrefixPattern: /^oneplus\s+/i,
  },
  {
    slug: 'oppo',
    name: 'OPPO',
    accentHex: '#10B981',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 440,
    gsmarenaPath: 'oppo-phones-82.php',
    gsmarenaMakerName: 'oppo',
    stripPrefixPattern: /^oppo\s+/i,
  },
  {
    slug: 'poco',
    name: 'POCO',
    accentHex: '#FACC15',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 100,
    parentBrandSlug: 'xiaomi',
    gsmarenaPath: 'xiaomi-phones-80.php',
    gsmarenaMakerName: 'xiaomi',
    includePattern: /\b(poco|pocophone)\b/i,
    stripPrefixPattern: /^xiaomi\s+/i,
  },
  {
    slug: 'realme',
    name: 'Realme',
    accentHex: '#F59E0B',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 301,
    gsmarenaPath: 'realme-phones-118.php',
    gsmarenaMakerName: 'realme',
    stripPrefixPattern: /^realme\s+/i,
  },
  {
    slug: 'redmagic',
    name: 'RedMagic',
    accentHex: '#DC2626',
    cameraStyle: 3,
    countryOrigin: 'CN',
    defaultCount: 45,
    parentBrandSlug: 'zte',
    gsmarenaPath: 'zte-phones-62.php',
    gsmarenaMakerName: 'zte',
    includePattern: /\bred\s*magic\b/i,
    stripPrefixPattern: /^zte\s+(nubia\s+)?/i,
  },
  {
    slug: 'redmi',
    name: 'Redmi',
    accentHex: '#F97316',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 220,
    parentBrandSlug: 'xiaomi',
    gsmarenaPath: 'xiaomi-phones-80.php',
    gsmarenaMakerName: 'xiaomi',
    includePattern: /\bredmi\b/i,
    stripPrefixPattern: /^xiaomi\s+/i,
  },
  {
    slug: 'samsung',
    name: 'Samsung',
    accentHex: '#3B82F6',
    cameraStyle: 3,
    countryOrigin: 'KR',
    defaultCount: 1473,
    gsmarenaPath: 'samsung-phones-9.php',
    gsmarenaMakerName: 'samsung',
    stripPrefixPattern: /^samsung\s+/i,
  },
  {
    slug: 'sharp',
    name: 'Sharp',
    accentHex: '#EF4444',
    cameraStyle: 1,
    countryOrigin: 'JP',
    defaultCount: 84,
    gsmarenaPath: 'sharp-phones-23.php',
    gsmarenaMakerName: 'sharp',
    stripPrefixPattern: /^sharp\s+/i,
  },
  {
    slug: 'sony',
    name: 'Sony',
    accentHex: '#818CF8',
    cameraStyle: 3,
    countryOrigin: 'JP',
    defaultCount: 164,
    gsmarenaPath: 'sony-phones-7.php',
    gsmarenaMakerName: 'sony',
    stripPrefixPattern: /^sony\s+/i,
  },
  {
    slug: 'tcl',
    name: 'TCL',
    accentHex: '#0EA5E9',
    cameraStyle: 0,
    countryOrigin: 'CN',
    defaultCount: 107,
    gsmarenaPath: 'tcl-phones-123.php',
    gsmarenaMakerName: 'tcl',
    stripPrefixPattern: /^tcl\s+/i,
  },
  {
    slug: 'tecno',
    name: 'Tecno',
    accentHex: '#3B82F6',
    cameraStyle: 1,
    countryOrigin: 'HK',
    defaultCount: 198,
    gsmarenaPath: 'tecno-phones-120.php',
    gsmarenaMakerName: 'tecno',
    stripPrefixPattern: /^tecno\s+/i,
  },
  {
    slug: 'ulefone',
    name: 'Ulefone',
    accentHex: '#F59E0B',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 155,
    gsmarenaPath: 'ulefone-phones-124.php',
    gsmarenaMakerName: 'ulefone',
    stripPrefixPattern: /^ulefone\s+/i,
  },
  {
    slug: 'vivo',
    name: 'vivo',
    accentHex: '#3B82F6',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 520,
    gsmarenaPath: 'vivo-phones-98.php',
    gsmarenaMakerName: 'vivo',
    excludePattern: /\biqoo\b/i,
    stripPrefixPattern: /^vivo\s+/i,
  },
  {
    slug: 'xiaomi',
    name: 'Xiaomi',
    accentHex: '#F97316',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 245,
    gsmarenaPath: 'xiaomi-phones-80.php',
    gsmarenaMakerName: 'xiaomi',
    excludePattern: /\b(redmi|poco|pocophone|black\s*shark)\b/i,
    stripPrefixPattern: /^xiaomi\s+/i,
  },
  {
    slug: 'zte',
    name: 'ZTE',
    accentHex: '#0EA5E9',
    cameraStyle: 1,
    countryOrigin: 'CN',
    defaultCount: 295,
    gsmarenaPath: 'zte-phones-62.php',
    gsmarenaMakerName: 'zte',
    excludePattern: /\b(nubia|red\s*magic)\b/i,
    stripPrefixPattern: /^zte\s+/i,
  },
];

/** All 38 mandatory brands sorted alphabetically (case-insensitive). */
export const BRANDS: BrandDefinition[] = [...RAW_BRANDS].sort((a, b) =>
  a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'en'),
);

export const BRAND_BY_SLUG: Map<string, BrandDefinition> = new Map(
  BRANDS.map((b) => [b.slug, b]),
);

/** Sub-brands checked BEFORE parent brands when classifying a full model name. */
const SUB_BRANDS: BrandDefinition[] = BRANDS.filter((b) => Boolean(b.parentBrandSlug));
const PARENT_AND_STANDALONE_BRANDS: BrandDefinition[] = BRANDS.filter((b) => !b.parentBrandSlug);

export function getBrandBySlug(slug: string): BrandDefinition | undefined {
  return BRAND_BY_SLUG.get(slug.trim().toLowerCase());
}

/**
 * Checks whether a raw device name belongs to the requested brand,
 * honoring sub-brand inclusion and parent-brand exclusion rules.
 */
export function matchesBrandRule(brand: BrandDefinition, rawName: string): boolean {
  if (brand.includePattern && !brand.includePattern.test(rawName)) {
    return false;
  }
  if (brand.excludePattern && brand.excludePattern.test(rawName)) {
    return false;
  }
  return true;
}

/**
 * Resolves a device's normalized brand among the 38 mandatory brands.
 * Returns null if the device does not belong to any supported brand.
 */
export function resolveSupportedBrand(
  rawName: string,
  hintBrandSlug?: string,
): BrandDefinition | null {
  const cleaned = rawName.trim();
  if (!cleaned) return null;
  if (/\b(black\s*shark|hmd)\b/i.test(cleaned)) return null;

  // 1. Check sub-brands first (e.g., "Xiaomi Redmi Note 14" -> Redmi, "ZTE nubia RedMagic 10" -> RedMagic)
  // Order RedMagic before nubia because RedMagic titles often contain "nubia RedMagic".
  const orderedSubBrands = [...SUB_BRANDS].sort((a, b) => {
    if (a.slug === 'redmagic') return -1;
    if (b.slug === 'redmagic') return 1;
    return 0;
  });
  for (const sub of orderedSubBrands) {
    if (matchesBrandRule(sub, cleaned)) {
      return sub;
    }
  }

  // 2. If caller already knows the parent brand (e.g., from a brand listing page)
  if (hintBrandSlug) {
    const hinted = getBrandBySlug(hintBrandSlug);
    if (hinted && matchesBrandRule(hinted, cleaned)) {
      return hinted;
    }
    return null;
  }

  // 3. Match standalone/parent brand prefix against the device name
  const lower = cleaned.toLowerCase();
  for (const brand of PARENT_AND_STANDALONE_BRANDS) {
    const nameLower = brand.name.toLowerCase();
    if (
      lower === nameLower ||
      lower.startsWith(`${nameLower} `) ||
      lower.startsWith(`${brand.slug} `) ||
      lower.startsWith(`${brand.slug}-`)
    ) {
      if (matchesBrandRule(brand, cleaned)) {
        return brand;
      }
    }
  }

  // 4. Special alias: GSMArena sometimes writes "RedMagic" without ZTE or "Poco" without Xiaomi
  if (/\bgoogle\s+pixel\b/i.test(cleaned) || /^pixel\s+\d/i.test(cleaned)) {
    return getBrandBySlug('google') ?? null;
  }
  if (/^iphone\s+/i.test(cleaned)) {
    return getBrandBySlug('apple') ?? null;
  }
  if (/^galaxy\s+/i.test(cleaned)) {
    return getBrandBySlug('samsung') ?? null;
  }
  if (/^xperia\s+/i.test(cleaned)) {
    return getBrandBySlug('sony') ?? null;
  }

  return null;
}

/**
 * Resolves a device brand among the 38 supported brands, or constructs a clean
 * dynamic BrandDefinition for valid homepage releases (e.g. Oukitel, Hotwav)
 * without adding them to the canonical 38-brand directory.
 */
export function resolveBrandOrDynamic(
  rawName: string,
  hintBrandSlug?: string,
): BrandDefinition | null {
  const supported = resolveSupportedBrand(rawName, hintBrandSlug);
  if (supported) return supported;

  const cleaned = rawName.trim();
  if (!cleaned) return null;
  if (/\b(black\s*shark|hmd)\b/i.test(cleaned)) return null;

  const firstToken = cleaned.split(/\s+/)[0]?.trim() ?? '';
  if (!firstToken || firstToken.length < 2) return null;

  const slug = firstToken.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug || slug === 'black-shark' || slug === 'hmd') return null;

  const escaped = firstToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    slug,
    name: firstToken,
    accentHex: '#38BDF8',
    cameraStyle: 1,
    countryOrigin: '',
    defaultCount: 1,
    gsmarenaPath: '',
    gsmarenaMakerName: slug,
    stripPrefixPattern: new RegExp(`^${escaped}\\s+`, 'i'),
  };
}

/**
 * Strips redundant parent/brand prefix so TechCore X renders clean model names
 * like "Redmi Note 14 Pro" instead of "Xiaomi Redmi Note 14 Pro".
 */
export function normalizeModelName(rawName: string, brand: BrandDefinition): string {
  let result = rawName.trim().replace(/\s+/g, ' ');
  if (brand.stripPrefixPattern) {
    const stripped = result.replace(brand.stripPrefixPattern, '').trim();
    if (stripped.length >= 2) {
      result = stripped;
    }
  }
  return result;
}

export function toBrandDto(brand: BrandDefinition, deviceCount?: number): BrandDto {
  return {
    slug: brand.slug,
    name: brand.name,
    device_count: deviceCount ?? brand.defaultCount,
    accent_hex: brand.accentHex,
    camera_style: brand.cameraStyle,
    country_origin: brand.countryOrigin,
  };
}
