import { load as loadHtml, type CheerioAPI } from 'cheerio/slim';
import {
  BRANDS,
  matchesBrandRule,
  normalizeModelName,
  resolveBrandOrDynamic,
  resolveSupportedBrand,
  type BrandDefinition,
} from '../config/brands.js';
import { detectDeviceType, isExcludedDevice } from '../config/deviceFilter.js';
import type { DeviceDto, RawDeviceSummary } from '../types/dto.js';
import { cacheService, TTL_MAKERS_SECONDS } from './cache.js';
import { fetchHtml, isRateLimited, UpstreamError } from './httpClient.js';
import {
  BOX_CONTENTS_UNSPECIFIED,
  extractLinkedNewsArticleCandidate,
  extractReviewPath,
  extractSameMonthDayFromArticleHtml,
  hasExactReleaseDay,
  normalizeHighResImageUrl,
  parseBoxContentsFromReviewHtml,
  parseDeviceDetailHtml,
  parseExactReleaseTimestamp,
  parseTargetMonthYear,
  pickBestSrcsetUrl,
} from './specParser.js';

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
 * keeping only devices belonging to the 38 supported brands.
 */
function parseDeviceList(
  $: CheerioAPI,
  selector: string,
  hintBrandSlug?: string,
  requiredBrand?: BrandDefinition,
  options?: { allowDynamicBrand?: boolean; fromHomepageLatest?: boolean },
): RawDeviceSummary[] {
  const results: RawDeviceSummary[] = [];
  const seenSlugs = new Set<string>();

  $(selector).each((_, el) => {
    const $a = $(el);
    const href = ($a.attr('href') ?? '').trim();
    if (!href || !/\.php(?:[?#]|$)/i.test(href)) return;
    if (/(?:^|\/)[a-z0-9_-]+-phones-(?:f-)?\d+/i.test(href)) return;

    const $img = $a.find('img').first();
    const rawImgSrc =
      pickBestSrcsetUrl($img.attr('srcset')) ||
      ($img.attr('data-src') ?? $img.attr('src') ?? '').trim();
    const imageUrl = normalizeHighResImageUrl(rawImgSrc);
    const tooltip = ($img.attr('title') ?? '').trim();

    const $label = $a.find('strong span, strong, span').first();
    const rawHtml = ($label.length ? $label.html() : $a.html()) ?? '';
    let rawName = loadHtml(`<div>${rawHtml.replace(/<br\s*\/?>/gi, ' ')}</div>`)('div')
      .text()
      .replace(/\s+/g, ' ')
      .trim();
    if (!rawName) {
      rawName = ($img.attr('alt') ?? $a.text() ?? '').replace(/\s+/g, ' ').trim();
    }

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

    const resolvedBrand =
      requiredBrand ??
      (options?.allowDynamicBrand
        ? resolveBrandOrDynamic(effectiveRawName, hintBrandSlug)
        : resolveSupportedBrand(effectiveRawName, hintBrandSlug));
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
      ...(options?.fromHomepageLatest ? { fromHomepageLatest: true } : {}),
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

function lookupMakerInfo(
  makers: Record<string, MakerInfo> | undefined,
  brand: BrandDefinition,
): MakerInfo | undefined {
  if (!makers) return undefined;
  const targetName = brand.gsmarenaMakerName.toLowerCase();
  return (
    makers[targetName] ??
    Object.values(makers).find((info) =>
      info.path.toLowerCase().startsWith(`${targetName}-phones-`),
    )
  );
}

export async function resolveBrandPath(brand: BrandDefinition): Promise<string> {
  // Prefer already-cached makers.php3 directory to avoid extra upstream calls on cold starts.
  const cachedMakers = cacheService.get<Record<string, MakerInfo>>('gsmarena:makers')?.value;
  const match = lookupMakerInfo(cachedMakers, brand);
  if (match?.path) return match.path;
  return brand.gsmarenaPath;
}

const MIN_RELEASE_YEAR = 2000;
const TTL_RAW_PAGE_SECONDS = 6 * 60 * 60; // 6 hours for raw parent pages
const EXPECTED_CARDS_PER_PAGE = 40;

function extractTooltipDateClauses(tooltip: string): {
  announcedClause: string;
  releasedClause: string;
} {
  if (!tooltip) return { announcedClause: '', releasedClause: '' };
  const announcedClause =
    tooltip.match(/\bAnnounced\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1]?.trim() ?? '';
  const releasedClause =
    tooltip.match(/\b(?:Released|Exp\.\s*release)\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1]?.trim() ?? '';
  return { announcedClause, releasedClause };
}

function extractYearFromClause(clause: string): number | null {
  if (!clause) return null;
  const maxYear = new Date().getUTCFullYear();
  const patterns = [
    /\b(199\d|20\d{2})\s*,?\s*[A-Za-z]+\s*,?\s*\d{1,2}\b/gi,
    /\b\d{1,2}\s*,?\s*[A-Za-z]+\s*,?\s*(199\d|20\d{2})\b/gi,
    /\b[A-Za-z]+\s+\d{1,2}\s*,?\s*(199\d|20\d{2})\b/gi,
    /\b(199\d|20\d{2})\s*,?\s*[A-Za-z]+\b/gi,
    /\b[A-Za-z]+\s*,?\s*(199\d|20\d{2})\b/gi,
    /\b(?:Q[1-4]\s+)?(199\d|20\d{2})\b/gi,
  ];
  for (const re of patterns) {
    for (const m of clause.matchAll(re)) {
      const yr = Number.parseInt(m[1], 10);
      if (yr >= 1990 && yr <= maxYear) return yr;
    }
  }
  return null;
}

function extractYearFromTooltip(tooltip: string): number | null {
  if (!tooltip) return null;
  // Extract STRICTLY from Announced / Released clauses, never from the model name (e.g. "Alcatel 2040").
  const { announcedClause, releasedClause } = extractTooltipDateClauses(tooltip);
  return extractYearFromClause(releasedClause) ?? extractYearFromClause(announcedClause);
}

function extractTimestampFromTooltip(tooltip: string): number {
  if (!tooltip) return 0;
  const { announcedClause, releasedClause } = extractTooltipDateClauses(tooltip);
  return parseExactReleaseTimestamp(
    announcedClause,
    releasedClause,
    releasedClause ? `Released ${releasedClause}` : '',
  ).timestampMs;
}

function buildPageUrl(
  basePath: string,
  page: number,
  pageTemplate?: string,
  pageUrls?: Record<number, string>,
): string {
  const cleanBase = basePath.trim().replace(/^\/+/, '');
  if (page <= 1) return `${BASE_URL}/${cleanBase}`;

  const exactHref = pageUrls?.[page];
  if (exactHref) {
    const cleanExact = exactHref.trim().replace(/^\/+/, '');
    return cleanExact.startsWith('http://') || cleanExact.startsWith('https://')
      ? cleanExact
      : `${BASE_URL}/${cleanExact}`;
  }

  if (pageTemplate && /-p\d+\.php(?:[?#]|$)/i.test(pageTemplate)) {
    const cleanTemplate = pageTemplate.trim().replace(/^\/+/, '');
    const substituted = cleanTemplate.replace(/-p\d+(\.php(?:[?#]|$))/i, `-p${page}$1`);
    return substituted.startsWith('http://') || substituted.startsWith('https://')
      ? substituted
      : `${BASE_URL}/${substituted}`;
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

export function parsePaginationMeta(
  $: CheerioAPI,
  currentPage: number,
  options?: { expectedDeviceCount?: number; rawCardCount?: number },
): {
  totalPages: number;
  hasNextPage: boolean;
  pageTemplate?: string;
  pageUrls: Record<number, string>;
} {
  let maxPage = currentPage;
  let pageTemplate: string | undefined;
  const pageUrls: Record<number, string> = {};

  const recordPageHref = (pageNum: number, href: string) => {
    if (!Number.isFinite(pageNum) || pageNum < 1) return;
    if (pageNum > maxPage) maxPage = pageNum;
    const cleanHref = href.trim();
    if (!cleanHref || cleanHref === '#') return;
    if (!pageUrls[pageNum]) {
      pageUrls[pageNum] = cleanHref.replace(/^\/+/, '');
    }
    if (!pageTemplate && /-p\d+\.php(?:[?#]|$)/i.test(cleanHref)) {
      pageTemplate = cleanHref.replace(/^\/+/, '');
    }
  };

  const inspectEl = (_: number, el: unknown) => {
    const $el = $(el as Parameters<typeof $>[0]);
    const text = $el.text().replace(/\s+/g, ' ').trim();
    const href = ($el.attr('href') ?? '').trim();

    let parsedPageFromText: number | null = null;
    if (/^\d+$/.test(text)) {
      const n = Number.parseInt(text, 10);
      if (Number.isFinite(n) && n >= 1) {
        parsedPageFromText = n;
        if (n > maxPage) maxPage = n;
      }
    }

    if (!href || href === '#') return;

    const hrefMatch = href.match(/-p(\d+)\.php(?:[?#]|$)/i);
    if (hrefMatch) {
      const n = Number.parseInt(hrefMatch[1], 10);
      recordPageHref(n, href);
    } else if (parsedPageFromText !== null) {
      recordPageHref(parsedPageFromText, href);
    }
  };

  // Primary GSMArena pagination block: .nav-pages a and .nav-pages strong, plus fallback selectors.
  $(
    '.nav-pages a, .nav-pages strong, .review-nav a[href*="-p"], .nav-pages-prevnext a, a.pages-next, a.prevnextbutton, link[rel="next"]',
  ).each(inspectEl);

  const nextCandidates = $(
    '.nav-pages a.prevnextbutton[title*="Next" i], .review-nav a.prevnextbutton[title*="Next" i], a.pages-next, a[title="Next page" i], link[rel="next"]',
  );
  let nextEnabled = false;
  nextCandidates.each((_, el) => {
    const $btn = $(el);
    if ($btn.hasClass('disabled')) return;
    const href = ($btn.attr('href') ?? '').trim();
    if (!href || href === '#') return;
    const targetMatch = href.match(/-p(\d+)\.php(?:[?#]|$)/i);
    if (targetMatch) {
      const nextNum = Number.parseInt(targetMatch[1], 10);
      if (nextNum <= currentPage) return;
      recordPageHref(nextNum, href);
    }
    nextEnabled = true;
  });

  // Fallback estimate from makers.php3 deviceCount when GSMArena omits distant page links
  // (e.g. a brand with 140+ total devices where page 1 only rendered ~40-50 cards).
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

interface RawUpstreamPage {
  items: RawDeviceSummary[];
  rawCardCount: number;
  totalPages: number;
  hasNextPage: boolean;
  reachedPre2000: boolean;
  pageTemplate?: string;
  pageUrls: Record<number, string>;
}

function isValidRawPage(page: RawUpstreamPage, expectedDeviceCount = 0, upstreamPage = 1): boolean {
  if (!page || !Array.isArray(page.items)) return false;
  if (!Number.isFinite(page.totalPages) || page.totalPages < 1) return false;
  if (page.items.length === 0 && !page.reachedPre2000) return false;
  // Guard against corrupt/partial page-1 parses cached for large brands like Apple.
  if (
    upstreamPage === 1 &&
    expectedDeviceCount >= 30 &&
    page.rawCardCount < 10 &&
    page.totalPages <= 1 &&
    !page.hasNextPage
  ) {
    return false;
  }
  return true;
}

/**
 * Parses raw maker listing HTML into a normalized RawUpstreamPage.
 * Exported for deterministic unit testing against GSMArena HTML fixtures.
 */
export function parseRawMakerPageHtml(
  html: string,
  upstreamPage: number,
  hintBrandSlug: string,
  expectedDeviceCount = 0,
): RawUpstreamPage {
  const $ = loadHtml(html);

  // Primary selector: .makers ul li a; fallback to .section-body ul li a if markup varies.
  let rawCardCount = $('.makers ul li').length;
  let rawItems = parseDeviceList($, '.makers ul li a', hintBrandSlug);
  if (rawItems.length === 0 && rawCardCount === 0) {
    rawCardCount = $('.section-body ul li').length;
    rawItems = parseDeviceList($, '.section-body ul li a', hintBrandSlug);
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
    rawCardCount,
  });

  // Determine pre-2000 cutoff robustly so a single stray old/odd item never terminates pagination.
  let datedCount = 0;
  let pre2000Count = 0;
  const recentYears: number[] = [];
  const filtered: RawDeviceSummary[] = [];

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
  const majorityPre2000 =
    datedCount > 0 && pre2000Count >= Math.max(2, Math.ceil(datedCount * 0.5));
  const allPre2000 = datedCount > 0 && pre2000Count === datedCount;
  const reachedPre2000 = allPre2000 || (upstreamPage > 1 && (tailAllPre2000 || majorityPre2000));

  return {
    items: filtered,
    rawCardCount,
    totalPages,
    hasNextPage,
    reachedPre2000,
    pageTemplate,
    pageUrls,
  };
}

/**
 * Fetches and caches a single upstream maker listing page (6h SWR) so historical
 * pagination and sub-brand scanning across parent pages stay fast.
 */
async function fetchRawMakerPage(
  makerKey: string,
  basePath: string,
  upstreamPage: number,
  hintBrandSlug: string,
  expectedDeviceCount = 0,
  pageTemplate?: string,
  pageUrls?: Record<number, string>,
): Promise<RawUpstreamPage> {
  const cacheKey = `raw-maker:${makerKey.toLowerCase()}:p${upstreamPage}`;
  const cached = await cacheService.getOrLoad<RawUpstreamPage>(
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
      shouldCache: (p) => isValidRawPage(p, expectedDeviceCount, upstreamPage),
    },
  );

  return cached.value;
}

export interface BrandPageResult {
  items: RawDeviceSummary[];
  page: number;
  currentPage: number;
  hasNextPage: boolean;
  totalPages: number;
}

/**
 * Fetches full historical pagination (2000 -> present, newest first) for any brand.
 * - Standalone brands map 1:1 to GSMArena's real paginated URLs (p1, p2, p3, ...).
 * - Sub-brands & parent brands with exclusions scan across cached parent pages until
 *   assembling a full batch of matching phones/tablets for the requested page.
 */
export async function fetchBrandListing(
  brand: BrandDefinition,
  page: number,
  pageSize = 20,
): Promise<BrandPageResult> {
  const safePage = Math.max(1, Math.floor(page));
  // Use cached makers directory if available; never block brand listings on an extra makers.php3 call.
  const cachedMakers = cacheService.get<Record<string, MakerInfo>>('gsmarena:makers')?.value;
  const cachedMatch = lookupMakerInfo(cachedMakers, brand);
  let basePath = cachedMatch?.path ?? brand.gsmarenaPath;
  let expectedDeviceCount = cachedMatch?.deviceCount ?? brand.defaultCount;

  const needsFiltering = Boolean(brand.includePattern || brand.excludePattern);

  if (!needsFiltering) {
    // Reuse exact .nav-pages href map & template discovered on page 1 or previous page if cached.
    const makerLower = brand.gsmarenaMakerName.toLowerCase();
    const cachedRefPage =
      safePage > 1
        ? (cacheService.get<RawUpstreamPage>(`raw-maker:${makerLower}:p${safePage - 1}`)?.value ??
            cacheService.get<RawUpstreamPage>(`raw-maker:${makerLower}:p1`)?.value)
        : undefined;
    const refTemplate = cachedRefPage?.pageTemplate;
    const refPageUrls = cachedRefPage?.pageUrls;

    let rawPage: RawUpstreamPage;
    try {
      rawPage = await fetchRawMakerPage(
        brand.gsmarenaMakerName,
        basePath,
        safePage,
        brand.slug,
        expectedDeviceCount,
        refTemplate,
        refPageUrls,
      );
    } catch (error) {
      // Only query makers.php3 dynamically if the curated static path returned 404.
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
            refPageUrls,
          );
        } else {
          throw error;
        }
      } else {
        throw error;
      }
    }
    const items = rawPage.items.filter((item) => matchesBrandRule(brand, item.rawName));
    // Order dated items newest -> oldest by exact timestamp; push undated items strictly to the bottom.
    const sorted = items
      .map((item, idx) => ({ item, idx, ts: extractTimestampFromTooltip(item.tooltip) }))
      .sort((a, b) => {
        if (a.ts !== b.ts) return b.ts - a.ts;
        return a.idx - b.idx;
      })
      .map((e) => e.item);

    const knownTotalPages = Math.max(1, rawPage.totalPages, cachedRefPage?.totalPages ?? 1);
    const hasNextPage = (rawPage.hasNextPage || safePage < knownTotalPages) && !rawPage.reachedPre2000;
    const totalPages = rawPage.reachedPre2000
      ? Math.max(1, safePage)
      : Math.max(1, knownTotalPages, safePage + (hasNextPage ? 1 : 0));

    return {
      items: sorted,
      page: safePage,
      currentPage: safePage,
      hasNextPage,
      totalPages,
    };
  }

  // Sub-brand or parent brand with sub-brand exclusions:
  // scan across parent pages (cached 6h SWR) until we gather enough items for `safePage`.
  const collected: RawDeviceSummary[] = [];
  const seen = new Set<string>();
  const targetCount = safePage * pageSize;
  const maxScanBudget = 25; // safety ceiling against extreme upstream sizes

  let upstreamPage = 1;
  let parentTotalPages = 1;
  let parentHasNext = true;
  let totalRawScanned = 0;
  let discoveredTemplate: string | undefined;
  let discoveredPageUrls: Record<number, string> = {};

  while (upstreamPage <= maxScanBudget) {
    let rawPage: RawUpstreamPage;
    try {
      rawPage = await fetchRawMakerPage(
        brand.gsmarenaMakerName,
        basePath,
        upstreamPage,
        brand.parentBrandSlug ?? brand.slug,
        expectedDeviceCount,
        discoveredTemplate,
        discoveredPageUrls,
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
        cameraStyle: brand.cameraStyle,
      });
    }

    parentHasNext = rawPage.hasNextPage && !rawPage.reachedPre2000;
    if (collected.length >= targetCount + 1 || !parentHasNext || upstreamPage >= parentTotalPages) {
      break;
    }
    upstreamPage++;
  }

  // Order dated items newest -> oldest by exact timestamp; push undated items strictly to the bottom.
  const sortedCollected = collected
    .map((item, idx) => ({ item, idx, ts: extractTimestampFromTooltip(item.tooltip) }))
    .sort((a, b) => {
      if (a.ts !== b.ts) return b.ts - a.ts;
      return a.idx - b.idx;
    })
    .map((e) => e.item);

  const start = (safePage - 1) * pageSize;
  const pageItems = sortedCollected.slice(start, start + pageSize);
  const moreAlreadyCollected = sortedCollected.length > start + pageSize;
  const hasNextPage = moreAlreadyCollected || parentHasNext;

  let estimatedTotalPages: number;
  if (!parentHasNext && upstreamPage >= parentTotalPages) {
    estimatedTotalPages = Math.max(1, Math.ceil(sortedCollected.length / pageSize));
  } else {
    const density = totalRawScanned > 0 ? sortedCollected.length / totalRawScanned : 0.25;
    const avgParentPerPage = upstreamPage > 0 ? totalRawScanned / upstreamPage : EXPECTED_CARDS_PER_PAGE;
    const estimatedTotalItems = Math.max(
      sortedCollected.length,
      Math.round(parentTotalPages * avgParentPerPage * Math.max(density, 0.08)),
    );
    estimatedTotalPages = Math.max(safePage + (hasNextPage ? 1 : 0), Math.ceil(estimatedTotalItems / pageSize));
  }

  return {
    items: pageItems,
    page: safePage,
    currentPage: safePage,
    hasNextPage,
    totalPages: Math.max(1, estimatedTotalPages),
  };
}

export type LatestTypeFilter = 'all' | 'phone' | 'tablet';

const TABLET_MAKER_SLUGS = [
  'apple',
  'samsung',
  'xiaomi',
  'honor',
  'lenovo',
];

const LATEST_PHONE_MAKER_SLUGS = [
  'samsung',
  'apple',
  'xiaomi',
];

const LATEST_ALL_MAKER_SLUGS = [
  'apple',
  'samsung',
  'xiaomi',
];

/**
 * Fetches latest announced / released devices synced directly with GSMArena's homepage
 * ("Latest devices" and "In stores now") first, followed by top maker listings (including tablets).
 */
export async function fetchLatestListing(
  type: LatestTypeFilter = 'all',
): Promise<RawDeviceSummary[]> {
  const seen = new Set<string>();
  const combined: RawDeviceSummary[] = [];

  const pushUnique = (list: RawDeviceSummary[]) => {
    for (const item of list) {
      if (type !== 'all' && item.deviceType !== type) continue;
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        combined.push(item);
      }
    }
  };

  const targetSlugs =
    type === 'tablet'
      ? TABLET_MAKER_SLUGS
      : type === 'phone'
        ? LATEST_PHONE_MAKER_SLUGS
        : LATEST_ALL_MAKER_SLUGS;

  const tasks: Array<Promise<RawDeviceSummary[]>> = [];

  // Task 0: Homepage "Latest devices" and "In stores now" modules (always first in order).
  tasks.push(
    (async () => {
      try {
        const homeHtml = await fetchHtml(`${BASE_URL}/`, {
          referer: `${BASE_URL}/`,
          timeoutMs: 6000,
          maxRetries: 0,
        });
        const $home = loadHtml(homeHtml);
        return [
          ...parseDeviceList($home, '.module-latest a.module-phones-link', undefined, undefined, {
            allowDynamicBrand: true,
            fromHomepageLatest: true,
          }),
          ...parseDeviceList($home, '.module-phones a.module-phones-link', undefined, undefined, {
            allowDynamicBrand: true,
            fromHomepageLatest: true,
          }),
        ];
      } catch {
        return [];
      }
    })(),
  );

  // Pull page 1 of top maker pages (6h SWR cached in raw-maker:*) in parallel.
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
            brand.slug,
          );
          return rawPage.items.filter((item) => {
            if (item.brandSlug !== brand.slug) return true;
            return matchesBrandRule(brand, item.rawName);
          });
        } catch {
          return [];
        }
      })(),
    );
  }

  const settled = await Promise.all(tasks);
  for (const list of settled) {
    pushUnique(list);
  }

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
  options?: {
    hintBrandSlug?: string;
    timeoutMs?: number;
    skipReviewFetch?: boolean;
    maxRetries?: number;
    retryOn429?: boolean;
  },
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
    maxRetries: options?.maxRetries ?? 0,
    retryOn429: options?.retryOn429 ?? false,
  });

  const parsed = parseDeviceDetailHtml(html, normalizedSlug, {
    hintBrandSlug: options?.hintBrandSlug,
  });

  if (!parsed) {
    throw new UpstreamError(`Could not parse device specifications for "${slug}"`, 502, false);
  }

  if (
    isExcludedDevice(
      `${parsed.brand_name} ${parsed.model_name}`,
      normalizedSlug,
      parsed.os_and_ui,
      parsed.display_size_inches,
    ) ||
    /\b(watchos|wear\s*os)\b/i.test(parsed.os_and_ui)
  ) {
    throw new UpstreamError(
      `Device "${slug}" is excluded (only phones and tablets are supported)`,
      404,
      false,
    );
  }

  // If neither Status nor Announced provided an exact day, inspect any linked official news article
  // from the same month and year (never inventing day "01").
  if (!hasExactReleaseDay(parsed)) {
    const target = parseTargetMonthYear(parsed);
    if (target) {
      let resolvedDay: string | undefined;
      const newsCandidate = extractLinkedNewsArticleCandidate(html, target.year, target.month);
      if (newsCandidate.exactDateDDMMYYYY) {
        resolvedDay = newsCandidate.exactDateDDMMYYYY;
      } else if (newsCandidate.articlePath && !options?.skipReviewFetch && !isRateLimited()) {
        try {
          const articleHtml = await fetchHtml(`${BASE_URL}/${newsCandidate.articlePath}`, {
            referer: `${BASE_URL}/${sourcePath}`,
            timeoutMs: 2500,
            maxRetries: 0,
            retryOn429: false,
          });
          resolvedDay =
            extractSameMonthDayFromArticleHtml(articleHtml, target.year, target.month) ?? undefined;
        } catch {
          // Non-fatal: keep exact MM/YYYY without fabricating day "01".
        }
      }
      if (resolvedDay) {
        const [dd, mm, yyyy] = resolvedDay.split('/').map((n) => Number.parseInt(n, 10));
        parsed.releaseDate = resolvedDay;
        parsed.released_date = resolvedDay;
        parsed.release_timestamp_ms = Date.UTC(yyyy, mm - 1, dd);
        if (parsed.specs) {
          parsed.specs.summary.released_date = resolvedDay;
        }
      }
    }
  }

  // If the spec table didn't list box contents, check the linked GSMArena review unboxing section.
  if (
    !options?.skipReviewFetch &&
    !isRateLimited() &&
    parsed.specs &&
    parsed.specs.extras.box_contents_items.length === 0
  ) {
    const reviewPath = extractReviewPath(html);
    if (reviewPath) {
      try {
        const reviewHtml = await fetchHtml(`${BASE_URL}/${reviewPath}`, {
          referer: `${BASE_URL}/${sourcePath}`,
          timeoutMs: 3500,
          maxRetries: 0,
          retryOn429: false,
        });
        const boxItems = parseBoxContentsFromReviewHtml(reviewHtml);
        if (boxItems.length > 0) {
          parsed.specs.extras.box_contents_items = boxItems;
          parsed.specs.extras.box_contents = boxItems.join(', ');
          parsed.boxContents = boxItems;
        }
      } catch {
        // Non-fatal: keep "Not specified by manufacturer" fallback.
      }
    }
  }

  parsed.boxContents = parsed.specs?.extras.box_contents_items.length
    ? parsed.specs.extras.box_contents_items
    : [BOX_CONTENTS_UNSPECIFIED];

  return parsed;
}
