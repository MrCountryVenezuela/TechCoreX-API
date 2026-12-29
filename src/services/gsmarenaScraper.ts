import { load as loadHtml, type CheerioAPI } from 'cheerio/slim';
import {
  BRANDS,
  matchesBrandRule,
  normalizeModelName,
  resolveSupportedBrand,
  type BrandDefinition,
} from '../config/brands.js';
import { detectDeviceType, isExcludedDevice } from '../config/deviceFilter.js';
import type { DeviceDto, RawDeviceSummary } from '../types/dto.js';
import { cacheService, TTL_MAKERS_SECONDS } from './cache.js';
import { fetchHtml, UpstreamError } from './httpClient.js';
import { parseDeviceDetailHtml } from './specParser.js';

const BASE_URL = 'https://www.gsmarena.com';

export interface MakerInfo {
  path: string;
  deviceCount: number;
}

const slugToPath = new Map<string, string>();

export function hrefToSlug(href: string): string {
  return href
    .trim()
    .replace(/^\/+/, '')
    .replace(/\.php$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/_/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export function rememberDevicePath(slug: string, sourcePath: string): void {
  const cleanPath = sourcePath.trim().replace(/^\/+/, '');
  if (slug && cleanPath) {
    slugToPath.set(slug, cleanPath);
  }
}

export function getRememberedPath(slug: string): string | undefined {
  return slugToPath.get(slug);
}

/**
 * Parses GSMArena maker listing links into normalized RawDeviceSummary objects,
 * keeping only devices belonging to the 40 supported brands.
 */
function parseDeviceList(
  $: CheerioAPI,
  selector: string,
  hintBrandSlug?: string,
  requiredBrand?: BrandDefinition,
): RawDeviceSummary[] {
  const results: RawDeviceSummary[] = [];
  const seenSlugs = new Set<string>();

  $(selector).each((_, el) => {
    const $a = $(el);
    const href = ($a.attr('href') ?? '').trim();
    if (!href || !href.endsWith('.php') || href.includes('-phones-')) return;

    const $img = $a.find('img').first();
    const imageUrl = ($img.attr('src') ?? '').trim() || null;
    const tooltip = ($img.attr('title') ?? '').trim();

    const $label = $a.find('strong span, span').first();
    const rawHtml = ($label.length ? $label.html() : $a.html()) ?? '';
    const rawName = loadHtml(`<div>${rawHtml.replace(/<br\s*\/?>/gi, ' ')}</div>`)('div')
      .text()
      .replace(/\s+/g, ' ')
      .trim();

    if (!rawName) return;

    // For parent brand listings, GSMArena omits the brand prefix inside the card title.
    const hintBrand = requiredBrand ?? (hintBrandSlug ? BRANDS.find((b) => b.slug === hintBrandSlug) : undefined);
    const effectiveRawName =
      hintBrand && !rawName.toLowerCase().startsWith(hintBrand.gsmarenaMakerName.toLowerCase())
        ? `${hintBrand.parentBrandSlug ? hintBrand.gsmarenaMakerName : hintBrand.name} ${rawName}`
        : rawName;

    if (isExcludedDevice(effectiveRawName, href, tooltip)) {
      return;
    }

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
      sourcePath: href.replace(/^\/+/, ''),
      rawName: effectiveRawName,
      imageUrl,
      tooltip,
      brandSlug: resolvedBrand.slug,
      brandName: resolvedBrand.name,
      modelName: normalizeModelName(rawName, resolvedBrand),
      deviceType: detectDeviceType(effectiveRawName, tooltip),
      accentHex: resolvedBrand.accentHex,
      cameraStyle: resolvedBrand.cameraStyle,
    });
  });

  return results;
}

/**
 * Dynamically resolves GSMArena maker URLs and real device counts from makers.php3.
 */
export async function fetchMakersDirectory(): Promise<Record<string, MakerInfo>> {
  const result = await cacheService.getOrLoad<Record<string, MakerInfo>>(
    'gsmarena:makers',
    TTL_MAKERS_SECONDS,
    async () => {
      const html = await fetchHtml(`${BASE_URL}/makers.php3`, {
        referer: `${BASE_URL}/`,
      });
      const $ = loadHtml(html);
      const map: Record<string, MakerInfo> = {};

      $('.st-text a').each((_, el) => {
        const $a = $(el);
        const href = ($a.attr('href') ?? '').trim();
        if (!href) return;

        const $clone = $a.clone();
        const spanText = $clone.find('span').text();
        $clone.find('span').remove();
        const makerName = $clone.text().replace(/\s+/g, ' ').trim().toLowerCase();
        const countMatch = spanText.match(/(\d+)/);
        const deviceCount = countMatch ? Number.parseInt(countMatch[1], 10) : 0;

        if (makerName) {
          map[makerName] = { path: href.replace(/^\/+/, ''), deviceCount };
        }
      });

      return map;
    },
    { shouldCache: (m) => Object.keys(m).length > 10 },
  );

  return result.value;
}

export async function resolveBrandPath(brand: BrandDefinition): Promise<string> {
  try {
    const makers = await fetchMakersDirectory();
    const match = makers[brand.gsmarenaMakerName.toLowerCase()];
    if (match?.path) return match.path;
  } catch {
    // Fall back to curated maker path if makers.php3 is temporarily unreachable.
  }
  return brand.gsmarenaPath;
}

function buildPageUrl(basePath: string, page: number): string {
  if (page <= 1) return `${BASE_URL}/${basePath}`;
  const match = basePath.match(/^([a-z0-9_-]+)-phones-(\d+)\.php$/i);
  if (match) {
    return `${BASE_URL}/${match[1]}-phones-f-${match[2]}-0-p${page}.php`;
  }
  return `${BASE_URL}/${basePath}`;
}

export interface BrandPageResult {
  items: RawDeviceSummary[];
  hasNextPage: boolean;
}

/**
 * Fetches a single upstream page for a brand or its parent listing.
 * For sub-brands and parent brands with exclusions, scans up to 3 upstream pages
 * to assemble a full, deduplicated page of matching smartphones.
 */
export async function fetchBrandListing(
  brand: BrandDefinition,
  page: number,
  pageSize = 20,
): Promise<BrandPageResult> {
  const basePath = await resolveBrandPath(brand);
  const needsFiltering = Boolean(brand.includePattern || brand.excludePattern);

  if (!needsFiltering) {
    const url = buildPageUrl(basePath, page);
    const html = await fetchHtml(url, { referer: `${BASE_URL}/makers.php3` });
    const $ = loadHtml(html);
    const items = parseDeviceList($, '.makers ul li a', brand.slug, brand);
    const hasNextPage = $('.nav-pages a.prevnextbutton[title="Next page"], .nav-pages a:contains("Next")').length > 0;
    return { items, hasNextPage };
  }

  // Sub-brand or filtered parent: collect across upstream pages until page * pageSize items
  const collected: RawDeviceSummary[] = [];
  const seen = new Set<string>();
  const targetCount = page * pageSize;
  const maxUpstreamPages = Math.min(page + 4, 8);
  let hasNextPage = false;

  for (let upstreamPage = 1; upstreamPage <= maxUpstreamPages; upstreamPage++) {
    const url = buildPageUrl(basePath, upstreamPage);
    let html: string;
    try {
      html = await fetchHtml(url, { referer: `${BASE_URL}/makers.php3` });
    } catch (error) {
      if (upstreamPage === 1) throw error;
      break;
    }

    const $ = loadHtml(html);
    const pageItems = parseDeviceList($, '.makers ul li a', brand.parentBrandSlug ?? brand.slug, brand);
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
    hasNextPage: collected.length > start + pageSize || hasNextPage,
  };
}

/**
 * Fetches latest announced / released devices filtered strictly to the 40 supported brands.
 */
export async function fetchLatestListing(): Promise<RawDeviceSummary[]> {
  const seen = new Set<string>();
  const combined: RawDeviceSummary[] = [];

  const pushUnique = (list: RawDeviceSummary[]) => {
    for (const item of list) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        combined.push(item);
      }
    }
  };

  // Primary source: GSMArena homepage "Latest devices" and "In stores now" modules
  // (fast, public, not Turnstile-gated).
  const homeHtml = await fetchHtml(`${BASE_URL}/`, { referer: `${BASE_URL}/` });
  const $home = loadHtml(homeHtml);

  pushUnique(parseDeviceList($home, '.module-latest a.module-phones-link'));
  pushUnique(parseDeviceList($home, '.module-phones a.module-phones-link'));

  return combined;
}

/**
 * Infers likely brand slugs from a model/family search query so search can fetch
 * clean, non-gated brand listing pages directly.
 */
export function inferBrandSlugsFromQuery(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const matched = new Set<string>();

  for (const brand of BRANDS) {
    if (q.includes(brand.name.toLowerCase()) || q.includes(brand.slug)) {
      matched.add(brand.slug);
    }
  }

  const familyAliases: Array<[RegExp, string]> = [
    [/\b(iphone|ipad|ios|ipados)\b/i, 'apple'],
    [/\bgalaxy\b/i, 'samsung'],
    [/\bpixel\b/i, 'google'],
    [/\b(edge|razr|moto\s*[ge])\b/i, 'motorola'],
    [/\bxperia\b/i, 'sony'],
    [/\b(rog\s*phone|zenfone)\b/i, 'asus'],
    [/\bfind\s*[xn]\b|\breno\b/i, 'oppo'],
    [/\bnord\b/i, 'oneplus'],
    [/\b(mate|pura|nova|pocket)\b/i, 'huawei'],
    [/\bmagic\s*\d|\bmagic\s*v/i, 'honor'],
    [/\b(camon|phantom|pova|spark)\b/i, 'tecno'],
    [/\b(gt\s*\d|note\s*\d+\s*pro|zero\s*\d)\b/i, 'infinix'],
    [/\bphone\s*\([1234]/i, 'nothing'],
    [/\baxon\b/i, 'zte'],
    [/\baquos\b/i, 'sharp'],
    [/\barmor\b/i, 'ulefone'],
  ];

  for (const [pattern, slug] of familyAliases) {
    if (pattern.test(q)) {
      matched.add(slug);
    }
  }

  return [...matched];
}

/**
 * Resolves a normalized slug back to its GSMArena .php path and parses full specs.
 */
export async function fetchDeviceBySlug(
  slug: string,
  options?: { hintBrandSlug?: string; timeoutMs?: number },
): Promise<DeviceDto> {
  const normalizedSlug = hrefToSlug(slug);
  let sourcePath = getRememberedPath(normalizedSlug);

  // If slug contains GSMArena numeric ID suffix (e.g. samsung-galaxy-s25-ultra-13322)
  if (!sourcePath && /-\d{3,6}$/.test(normalizedSlug)) {
    const idMatch = normalizedSlug.match(/^(.*)-(\d{3,6})$/);
    if (idMatch) {
      sourcePath = `${idMatch[1].replace(/-/g, '_')}-${idMatch[2]}.php`;
    }
  }

  // Cold-start fallback without numeric ID: resolve via the inferred brand listing page
  // (never hits Turnstile-gated search forms).
  if (!sourcePath) {
    const guessedBrands = inferBrandSlugsFromQuery(normalizedSlug.replace(/-/g, ' '));
    const candidateBrandSlug = options?.hintBrandSlug ?? guessedBrands[0];
    if (candidateBrandSlug) {
      const brand = BRANDS.find((b) => b.slug === candidateBrandSlug);
      if (brand) {
        const listing = await fetchBrandListing(brand, 1, 40);
        const match =
          listing.items.find(
            (c) => c.slug === normalizedSlug || c.slug.startsWith(`${normalizedSlug}-`),
          ) ??
          listing.items.find((c) => normalizedSlug.includes(c.modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-')));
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
    maxRetries: 0,
  });

  const parsed = parseDeviceDetailHtml(html, normalizedSlug, {
    hintBrandSlug: options?.hintBrandSlug,
  });

  if (!parsed) {
    throw new UpstreamError(`Could not parse device specifications for "${slug}"`, 502, false);
  }

  if (
    isExcludedDevice(`${parsed.brand_name} ${parsed.model_name}`, normalizedSlug, parsed.os_and_ui) ||
    /\b(watchos|wear\s*os)\b/i.test(parsed.os_and_ui)
  ) {
    throw new UpstreamError(
      `Device "${slug}" is excluded (only phones and tablets are supported)`,
      404,
      false,
    );
  }

  return parsed;
}
