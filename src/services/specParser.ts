import { load as loadHtml } from 'cheerio/slim';
import {
  normalizeModelName,
  resolveBrandOrDynamic,
  resolveSupportedBrand,
  type BrandDefinition,
} from '../config/brands.js';
import { detectDeviceType } from '../config/deviceFilter.js';
import type {
  CameraLensDto,
  DetailedSpecsDto,
  DeviceDto,
  DeviceStatusKey,
  DeviceTypeKey,
  RawDeviceSummary,
} from '../types/dto.js';

function cleanText(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Upgrades thumbnail/compressed GSMArena image URLs to their original high-resolution source.
 */
export function normalizeHighResImageUrl(rawUrl: string | null | undefined): string | null {
  const cleaned = cleanText(rawUrl);
  if (!cleaned || cleaned.startsWith('data:')) return null;

  let normalized = cleaned;
  if (normalized.startsWith('//')) {
    normalized = `https:${normalized}`;
  } else if (normalized.startsWith('/')) {
    normalized = `https://www.gsmarena.com${normalized}`;
  } else if (normalized.startsWith('http://')) {
    normalized = `https://${normalized.slice('http://'.length)}`;
  }

  // Upgrade GSMArena compressed thumbnail paths to full-resolution originals.
  normalized = normalized
    .replace(/\/vv\/(?:smallpic|thumbs?)\//i, '/vv/bigpic/')
    .replace(/\/imgroot\/news\/(\d+)\/(\d+)\/([^/]+)\/-344x215\//i, '/imgroot/news/$1/$2/$3/')
    .replace(/[-_](?:thumb|small)(\.(?:jpe?g|png|webp))(?=[?#]|$)/i, '$1');

  // Strip resize/compression query params if present.
  try {
    const parsed = new URL(normalized);
    for (const param of ['w', 'width', 'h', 'height', 'resize', 'q', 'quality', 'fit']) {
      parsed.searchParams.delete(param);
    }
    normalized = parsed.toString();
  } catch {
    // Keep normalized string if not a standard absolute URL.
  }

  return normalized;
}

/**
 * Picks the highest-resolution candidate from an HTML srcset attribute if present.
 */
export function pickBestSrcsetUrl(srcset: string | undefined | null): string | null {
  const raw = cleanText(srcset);
  if (!raw) return null;
  let bestUrl: string | null = null;
  let bestScore = -1;
  for (const part of raw.split(',')) {
    const tokens = part.trim().split(/\s+/);
    if (!tokens[0]) continue;
    const descriptor = tokens[1] ?? '';
    const num = Number.parseFloat(descriptor);
    const score = Number.isFinite(num) ? num : 1;
    if (score >= bestScore) {
      bestScore = score;
      bestUrl = tokens[0];
    }
  }
  return bestUrl;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_MAP: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

export const MIN_VALID_RELEASE_YEAR = 2000;

export function getMaxValidReleaseYear(): number {
  return new Date().getUTCFullYear();
}

export function isValidReleaseYear(year: number): boolean {
  return Number.isInteger(year) && year >= MIN_VALID_RELEASE_YEAR && year <= getMaxValidReleaseYear();
}

interface ParsedDateComponents {
  year: number;
  month: number;
  day: number;
  hasMonth: boolean;
  hasDay: boolean;
}

function parseDateComponents(raw: string): ParsedDateComponents | null {
  const s = cleanText(raw);
  if (!s) return null;
  const maxYear = getMaxValidReleaseYear();

  const isValidYr = (yr: number) => yr >= 1990 && yr <= maxYear;
  const isValidDay = (d: number) => d >= 1 && d <= 31;

  // 0. ISO date format YYYY-MM-DD (e.g. article "datePublished": "2026-12-30T...")
  const iso = s.match(/\b(199\d|20\d{2})-(\d{2})-(\d{2})(?=$|[\sT/.,;)])/);
  if (iso) {
    const year = Number.parseInt(iso[1], 10);
    const month = Number.parseInt(iso[2], 10) - 1;
    const day = Number.parseInt(iso[3], 10);
    if (isValidYr(year) && month >= 0 && month <= 11 && isValidDay(day)) {
      return { year, month, day, hasMonth: true, hasDay: true };
    }
  }

  // 1. Already formatted DD/MM/YYYY
  const dmySlash = s.match(/^(\d{2})\/(\d{2})\/(199\d|20\d{2})$/);
  if (dmySlash) {
    const day = Number.parseInt(dmySlash[1], 10);
    const month = Number.parseInt(dmySlash[2], 10) - 1;
    const year = Number.parseInt(dmySlash[3], 10);
    if (isValidYr(year) && month >= 0 && month <= 11 && isValidDay(day)) {
      return { year, month, day, hasMonth: true, hasDay: true };
    }
  }

  // 2. Already formatted MM/YYYY
  const mySlash = s.match(/^(\d{2})\/(199\d|20\d{2})$/);
  if (mySlash) {
    const month = Number.parseInt(mySlash[1], 10) - 1;
    const year = Number.parseInt(mySlash[2], 10);
    if (isValidYr(year) && month >= 0 && month <= 11) {
      return { year, month, day: 0, hasMonth: true, hasDay: false };
    }
  }

  // 3. Year-Month-Day with optional commas (e.g. "2026, December 22" or "2026, December, 22")
  for (const m of s.matchAll(/\b(199\d|20\d{2})\s*,?\s*([A-Za-z]+)\s*,?\s*(\d{1,2})\b/gi)) {
    const year = Number.parseInt(m[1], 10);
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    const day = Number.parseInt(m[3], 10);
    if (isValidYr(year) && monthIdx !== undefined && isValidDay(day)) {
      return { year, month: monthIdx, day, hasMonth: true, hasDay: true };
    }
  }

  // 4. Day-Month-Year with optional commas (e.g. "22 December 2026" or "22, December, 2026")
  for (const m of s.matchAll(/\b(\d{1,2})\s*,?\s*([A-Za-z]+)\s*,?\s*(199\d|20\d{2})\b/gi)) {
    const day = Number.parseInt(m[1], 10);
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    const year = Number.parseInt(m[3], 10);
    if (isValidYr(year) && monthIdx !== undefined && isValidDay(day)) {
      return { year, month: monthIdx, day, hasMonth: true, hasDay: true };
    }
  }

  // 5. Month-Day-Year with optional comma (e.g. "December 22, 2026" or "December 22 2026")
  for (const m of s.matchAll(/\b([A-Za-z]+)\s+(\d{1,2})\s*,?\s*(199\d|20\d{2})\b/gi)) {
    const monthIdx = MONTH_MAP[m[1].toLowerCase()];
    const day = Number.parseInt(m[2], 10);
    const year = Number.parseInt(m[3], 10);
    if (isValidYr(year) && monthIdx !== undefined && isValidDay(day)) {
      return { year, month: monthIdx, day, hasMonth: true, hasDay: true };
    }
  }

  // 6a. Year-Month without day (e.g. "2026, December")
  for (const m of s.matchAll(/\b(199\d|20\d{2})\s*,?\s*([A-Za-z]+)\b/gi)) {
    const year = Number.parseInt(m[1], 10);
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    if (isValidYr(year) && monthIdx !== undefined) {
      return { year, month: monthIdx, day: 0, hasMonth: true, hasDay: false };
    }
  }

  // 6b. Month-Year without day (e.g. "December 2026" or "December, 2026")
  for (const m of s.matchAll(/\b([A-Za-z]+)\s*,?\s*(199\d|20\d{2})\b/gi)) {
    const monthIdx = MONTH_MAP[m[1].toLowerCase()];
    const year = Number.parseInt(m[2], 10);
    if (isValidYr(year) && monthIdx !== undefined) {
      return { year, month: monthIdx, day: 0, hasMonth: true, hasDay: false };
    }
  }

  // 7. Generic year only (no month, no day) strictly within [1990, currentYear]
  for (const m of s.matchAll(/\b(199\d|20\d{2})\b/g)) {
    const year = Number.parseInt(m[1], 10);
    if (isValidYr(year)) {
      return { year, month: -1, day: 0, hasMonth: false, hasDay: false };
    }
  }

  return null;
}

export function extractActualReleasedClause(statusText: string): string {
  const s = cleanText(statusText);
  if (!s) return '';
  const relMatch = s.match(/\breleased\s+([^;|)]+?)(?:\.(?:\s|$)|$)/i);
  return relMatch ? cleanText(relMatch[1]) : '';
}

export function extractExpectedReleaseClause(statusText: string): string {
  const s = cleanText(statusText);
  if (!s) return '';
  const expMatch = s.match(/\bexp\.\s*release\s+([^;|)]+?)(?:\.(?:\s|$)|$)/i);
  return expMatch ? cleanText(expMatch[1]) : '';
}

export function extractReleasedClause(statusText: string): string {
  return extractActualReleasedClause(statusText) || extractExpectedReleaseClause(statusText);
}

export function parseExactReleaseTimestamp(
  announcedDate: string,
  releasedDate = '',
  statusRaw = '',
): { timestampMs: number; hasMonth: boolean; hasDay: boolean } {
  const candidates = [
    extractActualReleasedClause(statusRaw),
    releasedDate,
    announcedDate,
    extractExpectedReleaseClause(statusRaw),
    statusRaw,
  ];

  // Pass 1: exact day/month/year (prioritizing Released over Announced)
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && parsed.hasDay) {
      return {
        timestampMs: Date.UTC(parsed.year, parsed.month, parsed.day),
        hasMonth: true,
        hasDay: true,
      };
    }
  }

  // Pass 2: month/year without day
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth) {
      return {
        timestampMs: Date.UTC(parsed.year, parsed.month, 1),
        hasMonth: true,
        hasDay: false,
      };
    }
  }

  // Pass 3: valid year only
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed) {
      return {
        timestampMs: Date.UTC(parsed.year, 0, 1),
        hasMonth: false,
        hasDay: false,
      };
    }
  }

  return { timestampMs: 0, hasMonth: false, hasDay: false };
}

export function hasRealReleaseDate(device: DeviceDto): boolean {
  const statusRaw = device.specs?.summary?.status_raw ?? '';
  const releasedDate = device.released_date ?? device.specs?.summary?.released_date ?? '';
  const announcedDate = device.announced_date || device.specs?.summary?.announced_date || '';
  return parseExactReleaseTimestamp(announcedDate, releasedDate, statusRaw).hasMonth;
}

export function isUpcomingOrUnannounced(device: DeviceDto): boolean {
  const statusRaw = (device.specs?.summary?.status_raw ?? '').toLowerCase();
  const announced = (device.announced_date || '').toLowerCase();
  const combined = `${statusRaw} ${announced}`;
  if (device.status === 'rumored') return true;
  if (/not\s+announced(\s+yet)?|rumou?red|cancelled|canceled|discontinued/i.test(combined)) {
    return true;
  }
  // Allow officially announced devices with a real month/day even if status says "Coming soon. Exp. release ..."
  if (hasRealReleaseDate(device) && !/rumou?red|cancelled|canceled/i.test(statusRaw)) {
    return false;
  }
  if (device.status === 'upcoming') return true;
  if (/coming\s+soon|exp\.\s*release/i.test(combined)) return true;
  if (statusRaw && !/available|released/i.test(statusRaw)) {
    return true;
  }
  return false;
}

export function isValidLatestDevice(device: DeviceDto): boolean {
  if (isUpcomingOrUnannounced(device)) return false;
  if (!hasRealReleaseDate(device)) return false;
  if (!device.display_size_inches || device.display_size_inches <= 0) return false;
  if (!device.battery_mah || device.battery_mah <= 0) return false;
  return true;
}

function parseReleaseYear(yearText: string, statusText: string): number {
  const maxYear = getMaxValidReleaseYear();
  const extractValid = (text: string): number => {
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
  const relSegment = statusText.match(/(?:released|exp\.\s*release)\s+[^.;]+/i)?.[0] ?? '';
  return extractValid(relSegment);
}

function parseAnnouncedDate(yearText: string): string {
  const cleaned = cleanText(yearText);
  if (!cleaned) return '';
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

function parseReleasedDate(statusText: string): string {
  return extractReleasedClause(statusText);
}

function parseDeviceStatus(statusText: string): DeviceStatusKey {
  const lower = statusText.toLowerCase();
  if (lower.includes('rumored') || lower.includes('cancelled') || lower.includes('canceled')) {
    return 'rumored';
  }
  if (
    lower.includes('coming soon') ||
    lower.includes('exp. release') ||
    lower.includes('not announced')
  ) {
    return 'upcoming';
  }
  return 'available';
}

function parseFirstInt(text: string, pattern: RegExp): number {
  const match = text.match(pattern);
  if (!match) return 0;
  const parsed = Number.parseInt(match[1].replace(/,/g, ''), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseFirstFloat(text: string, pattern: RegExp): number {
  const match = text.match(pattern);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[1]);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

function parseDimensionsMm(dimensions: string): {
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
} {
  // Handle single dimension line like "162.5 x 74.7 x 8.8 mm" or unfolded first for foldables.
  const match = dimensions.match(
    /(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*mm/i,
  );
  if (!match) return { lengthMm: 0, widthMm: 0, thicknessMm: 0 };
  return {
    lengthMm: Number.parseFloat(match[1]),
    widthMm: Number.parseFloat(match[2]),
    thicknessMm: Number.parseFloat(match[3]),
  };
}

function parseRefreshRate(displayType: string): number {
  const matches = [...displayType.matchAll(/\b(60|90|120|144|165|185|240)\s*Hz\b/gi)];
  if (matches.length === 0) return 60;
  return Math.max(...matches.map((m) => Number.parseInt(m[1], 10)));
}

function parsePeakBrightness(displayType: string): number {
  const peakMatch = displayType.match(/(\d{3,5})\s*nits?\s*\(peak\)/i);
  if (peakMatch) return Number.parseInt(peakMatch[1], 10);
  const allMatches = [...displayType.matchAll(/(\d{3,5})\s*nits?/gi)];
  if (allMatches.length === 0) return 0;
  return Math.max(...allMatches.map((m) => Number.parseInt(m[1], 10)));
}

function parseDisplayFeatures(displayType: string): string {
  const parts = displayType
    .split(',')
    .map((p) => p.trim())
    .filter((p) =>
      /(Hz|HDR|Dolby|nits|PWM|LTPO|color|1B|68B|Always-on|Ultra HDR|True Tone|ProMotion|DC dimming)/i.test(
        p,
      ),
    );
  return [...new Set(parts)].join(', ');
}

function parseIpRating(bodyOther: string, build: string): string {
  const combined = `${bodyOther} ${build}`;
  const matches = [...combined.matchAll(/\b(IP\d{2}[A-Z]?|MIL-STD-810[A-Z]?)\b/gi)];
  if (matches.length === 0) return '';
  return [...new Set(matches.map((m) => m[1].toUpperCase()))].join(' / ');
}

const UI_SKIN_PATTERN =
  /\b(One UI|HyperOS|MIUI|MagicOS|Magic UI|XOS|HiOS|itel OS|ColorOS|OxygenOS|Realme UI|Funtouch(?: OS)?|OriginOS|Nothing OS|MyUX|My UI|Hello UI|EMUI|HarmonyOS NEXT|Flyme(?: OS| AIOS)?|ZUI|MyOS|Nebula AIOS|RedMagic OS|ROG UI|ZenUI|JoyUI|AQUOS|Xperia UI)\s*(?:[\d.]+(?:\s*(?:Go|Lite|Mini|Pro|Core))?)?/gi;

/**
 * Formats the full OS lifecycle from factory version to latest upgradable version
 * plus major upgrade policy and UI skin (e.g. "Android 13 → Android 15 (HyperOS 2) • up to 4 major Android upgrades").
 * Never prefixes iOS, iPadOS, or HarmonyOS devices with "Android".
 */
function sanitizeOs(rawOs: string, brandSlug: string): string {
  let cleaned = cleanText(rawOs);
  if (!cleaned) {
    return brandSlug === 'apple' ? 'iOS' : '';
  }

  // Detect primary OS family so conflicting stray prefixes are always stripped.
  const isApple =
    brandSlug === 'apple' ||
    (/\b(iPadOS|iOS)\s*[\d.]+/i.test(cleaned) && !/\bAndroid\s*[\d.]+/i.test(cleaned));
  const isHarmony =
    /\bHarmonyOS\b/i.test(cleaned) && !/\bAndroid\s*[\d.]+/i.test(cleaned);

  if (isApple) {
    cleaned = cleaned.replace(/\bAndroid\b/gi, '').replace(/\s+/g, ' ').trim();
  } else if (isHarmony) {
    cleaned = cleaned
      .replace(/\b(Android|iPadOS|iOS)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  } else if (/\bAndroid\b/i.test(cleaned)) {
    cleaned = cleaned.replace(/\b(iPadOS|iOS)\b/gi, '').replace(/\s+/g, ' ').trim();
  }

  // Normalize separator punctuation after stripping tokens.
  cleaned = cleaned.replace(/,\s*,+/g, ', ').replace(/^\s*[,;]+\s*/, '').trim();

  // Extract primary OS family + initial factory version (e.g. "Android 13", "iOS 16", "iPadOS 17.5", "HarmonyOS 4.2")
  const primaryFamilyRe = isApple
    ? /\b(iPadOS|iOS)\s*([\d.]+(?:\s*\(Go edition\))?)/i
    : isHarmony
      ? /\b(HarmonyOS(?:\s*NEXT)?)\s*([\d.]+)/i
      : /\b(Android)\s*([\d.]+(?:\s*\(Go edition\))?)/i;

  const primaryMatch = cleaned.match(primaryFamilyRe);
  if (!primaryMatch) {
    return cleaned;
  }

  const familyName = primaryMatch[1];
  const initialVersion = `${familyName} ${cleanText(primaryMatch[2])}`;

  // Extract target upgrade version: e.g. "upgradable to Android 15", "upgradable to iOS 18.3", "upgradable to 15"
  let targetVersion = '';
  const upgradeTargetMatch = cleaned.match(
    /\b(?:upgradable|planned upgrade)\s+to\s+(?:(Android|iPadOS|iOS|HarmonyOS(?:\s*NEXT)?)\s*)?([\d.]+)/i,
  );
  if (upgradeTargetMatch) {
    const targetFamily = upgradeTargetMatch[1] || familyName;
    targetVersion = `${targetFamily} ${cleanText(upgradeTargetMatch[2])}`;
  }

  // Extract major upgrade promise: e.g. "up to 7 major Android upgrades", "up to 4 major OS updates"
  const policyMatch = cleaned.match(
    /\bup\s+to\s+\d+\s+(?:major\s+)?(?:Android|OS|iOS|iPadOS|HarmonyOS)?\s*(?:upgrades?|updates?)(?:\s*\([^)]*\))?/i,
  );
  const upgradePolicy = policyMatch ? cleanText(policyMatch[0]) : '';

  // Extract UI customization layer(s) (One UI, HyperOS, MagicOS, XOS, ColorOS, OxygenOS, etc.)
  const skins = [...cleaned.matchAll(UI_SKIN_PATTERN)]
    .map((m) => cleanText(m[0]))
    .filter((s) => s.toLowerCase() !== familyName.toLowerCase())
    .filter((s) => !/^harmonyos\b/i.test(s) || !isHarmony);
  const uniqueSkins = [...new Set(skins)];

  // Build clean lifecycle string: "Android 13 → Android 15 (HyperOS 2) • up to 4 major Android upgrades"
  const versionRange =
    targetVersion && targetVersion.toLowerCase() !== initialVersion.toLowerCase()
      ? `${initialVersion} → ${targetVersion}`
      : initialVersion;

  const skinPart = uniqueSkins.length > 0 ? ` (${uniqueSkins.join(', ')})` : '';
  const policyPart = upgradePolicy ? ` • ${upgradePolicy}` : '';

  return `${versionRange}${skinPart}${policyPart}`.trim();
}

function parseChipsetDetails(chipset: string): {
  chipsetCode: string;
  processNm: string;
} {
  const codeMatch = chipset.match(
    /\b(SM\d{4}[A-Z0-9-]*|MT\d{4}[A-Z0-9]*|S5E\d{4}|K\d{4}|T\d{3,4}|SC\d{4}[A-Z0-9]*|SDM\d{3}|QM\d{4})\b/i,
  );
  const nmMatch = chipset.match(/\b(\d+(?:\.\d+)?\s*nm)\b/i);
  return {
    chipsetCode: codeMatch ? codeMatch[1].toUpperCase() : '',
    processNm: nmMatch ? nmMatch[1].toLowerCase().replace(/\s+/, ' ') : '',
  };
}

function inferCpuIsa(chipset: string, cpu: string): string {
  const text = `${chipset} ${cpu}`.toLowerCase();
  if (/(a17|a18|a19|a20|snapdragon 8 elite|snapdragon 8 gen [2345]|dimensity 9[2345]00|exynos 2[45]00|tensor g[45])/.test(text)) {
    return 'ARMv9.2-A (64-bit)';
  }
  if (/(snapdragon 8 gen 1|dimensity 9000|dimensity 8\d{3}|exynos 2200|tensor g[123]|cortex-x[1-4]|cortex-a71[05]|cortex-a72[05])/.test(text)) {
    return 'ARMv9-A (64-bit)';
  }
  if (/(octa-core|hexa-core|deca-core|cortex-a\d{2}|kryo|oryon|apple)/.test(text)) {
    return 'ARMv8-A (64-bit)';
  }
  return '';
}

function parseAntutuScore(fullPageText: string): number {
  const match = fullPageText.match(/AnTuTu:\s*([\d,]+)(?:\s*\(v\d+\))?/i);
  if (!match) return 0;
  const parsed = Number.parseInt(match[1].replace(/,/g, ''), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseMemoryDetails(internalMemory: string, memoryOther: string): {
  variants: string[];
  ramOptions: string[];
  storageOptions: string[];
  maxRamGb: number;
  storageType: string;
  ramType: string;
} {
  const combined = `${internalMemory} ${memoryOther}`;
  const variants = internalMemory
    .split(',')
    .map((p) => cleanText(p))
    .filter((p) => /\d+\s*(GB|TB)/i.test(p) && !/^(UFS|NVMe|eMMC)/i.test(p));

  const ramSet = new Set<number>();
  for (const m of internalMemory.matchAll(/\b(\d{1,2})\s*GB\s*RAM\b/gi)) {
    ramSet.add(Number.parseInt(m[1], 10));
  }
  const ramOptions = [...ramSet].sort((a, b) => a - b).map((n) => `${n}GB`);
  const maxRamGb = ramSet.size > 0 ? Math.max(...ramSet) : 0;

  const storageSet = new Set<string>();
  for (const v of variants) {
    const sm = v.match(/\b(\d{2,4}\s*GB|\d\s*TB)\b(?!\s*RAM)/i);
    if (sm) storageSet.add(cleanText(sm[1]).replace(/\s+/g, ''));
  }

  const storageMatch = combined.match(/\b(NVMe|UFS\s*\d(?:\.\d)?|eMMC\s*\d(?:\.\d)?)\b/i);
  const ramTypeMatch = combined.match(/\b(LPDDR\d+[A-Z]?)\b/i);

  let inferredRamType = ramTypeMatch ? ramTypeMatch[1].toUpperCase() : '';
  if (!inferredRamType && storageMatch) {
    const st = storageMatch[1].toUpperCase();
    if (st.includes('UFS 4')) inferredRamType = 'LPDDR5X';
    else if (st.includes('UFS 3.1')) inferredRamType = 'LPDDR5';
    else if (st.includes('UFS 2.2')) inferredRamType = 'LPDDR4X';
  }

  return {
    variants,
    ramOptions,
    storageOptions: [...storageSet],
    maxRamGb,
    storageType: storageMatch ? cleanText(storageMatch[1]) : '',
    ramType: inferredRamType,
  };
}

function parseCameraLenses(rawCameraLines: string[]): CameraLensDto[] {
  const lenses: CameraLensDto[] = [];
  for (const line of rawCameraLines) {
    const cleaned = cleanText(line);
    if (!cleaned || cleaned.toLowerCase() === 'no') continue;

    const mp = parseFirstInt(cleaned, /\b(\d{1,3})\s*MP\b/i);
    const apertureMatch = cleaned.match(/\bf\/\d+(?:\.\d+)?\b/i);
    const focalMatch = cleaned.match(/\b(\d{1,3}\s*mm)\b/i);
    const sensorMatch = cleaned.match(/\b(1\/\d+(?:\.\d+)?"?)\b/);
    const ois = /\bOIS\b/i.test(cleaned);

    let lensType = 'wide';
    if (/periscope/i.test(cleaned)) lensType = 'periscope telephoto';
    else if (/telephoto/i.test(cleaned)) lensType = 'telephoto';
    else if (/ultrawide|ultra-wide/i.test(cleaned)) lensType = 'ultrawide';
    else if (/macro/i.test(cleaned)) lensType = 'macro';
    else if (/depth/i.test(cleaned)) lensType = 'depth';
    else if (/tof|sl\s*3d|lidar/i.test(cleaned)) lensType = '3d / depth';

    lenses.push({
      label: `Cámara ${lenses.length + 1}`,
      raw: cleaned,
      megapixels: mp,
      aperture: apertureMatch ? apertureMatch[0].toLowerCase() : '',
      focal_length_mm: focalMatch ? focalMatch[1].replace(/\s+/g, '') : '',
      sensor_size: sensorMatch ? sensorMatch[1] : '',
      ois,
      lens_type: lensType,
    });
  }
  return lenses;
}

function parsePrimaryMp(cameraText: string): number {
  const matches = [...cameraText.matchAll(/\b(\d{1,3})\s*MP\b/gi)];
  if (matches.length === 0) return 0;
  return Number.parseInt(matches[0][1], 10);
}

function parseVideoFeatures(rearVideo: string, frontVideo: string): string {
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
    /\bHLG\b/gi,
  ];
  const found = new Set<string>();
  for (const re of tokens) {
    const matches = combined.match(re);
    if (matches) {
      for (const m of matches) found.add(cleanText(m));
    }
  }
  return [...found].join(', ');
}

function parseAudioCodecs(loudspeaker: string, soundOther: string, bluetooth: string): string {
  const combined = `${loudspeaker} ${soundOther} ${bluetooth}`;
  const hits = combined.match(
    /\b(Dolby Atmos|Hi-Res(?:\s+wireless)?\s+audio|aptX(?:\s+(?:HD|Adaptive|Lossless))?|LDAC|LHDC|Snapdragon Sound|AKG|Harman Kardon|Spatial Audio|24-bit\/192kHz|32-bit\/384kHz)\b/gi,
  );
  if (!hits) return '';
  return [...new Set(hits.map((h) => cleanText(h)))].join(', ');
}

function parseFingerprint(sensors: string): string {
  const match = sensors.match(/Fingerprint\s*\(([^)]+)\)/i);
  if (match) return `Fingerprint (${cleanText(match[1])})`;
  if (/face\s*id/i.test(sensors)) return 'No (Face ID)';
  if (/fingerprint/i.test(sensors)) return 'Fingerprint';
  return '';
}

function parseBatteryType(batDesc: string): string {
  const match = batDesc.match(/\b(Si\/C(?:\s*Li-Ion)?|Si-C(?:\s*Li-Ion)?|Li-Po|Li-Ion)\b/i);
  return match ? cleanText(match[1]) : '';
}

function parseWiredChargingText(chargingText: string): string {
  const parts = chargingText
    .split(',')
    .map((p) => cleanText(p))
    .filter((p) => /\bwired\b|\bPD\d?\b|\bQC\d?\b|\bPPS\b/i.test(p) && !/reverse/i.test(p));
  return parts.join(', ');
}

function parseWirelessChargingText(chargingText: string): string {
  const parts = chargingText
    .split(',')
    .map((p) => cleanText(p))
    .filter((p) => /\b(wireless|MagSafe|Qi2?)\b/i.test(p) && !/reverse/i.test(p));
  return parts.join(', ');
}

function parseWiredChargingW(chargingText: string): number {
  const match = chargingText.match(/(\d{1,3}(?:\.\d+)?)\s*W\s*wired/i);
  if (match) return Math.round(Number.parseFloat(match[1]));
  const fallback = chargingText.match(/\b(\d{1,3})\s*W\b/i);
  return fallback ? Number.parseInt(fallback[1], 10) : 0;
}

function parseWirelessChargingW(chargingText: string): number {
  const match = chargingText.match(/(\d{1,3}(?:\.\d+)?)\s*W\s*(?:wireless|MagSafe|Qi2?)/i);
  return match ? Math.round(Number.parseFloat(match[1])) : 0;
}

function parseReverseCharging(chargingText: string): string {
  const wired = chargingText.match(/(\d{1,2}(?:\.\d+)?W\s*reverse\s*wired)/i);
  const wireless = chargingText.match(/(\d{1,2}(?:\.\d+)?W\s*reverse\s*wireless)/i);
  const parts = [wired?.[1], wireless?.[1]].filter(Boolean).map((s) => cleanText(s));
  if (parts.length > 0) return parts.join(', ');
  if (/reverse\s+wireless/i.test(chargingText)) return 'Reverse wireless';
  if (/reverse\s+wired/i.test(chargingText)) return 'Reverse wired';
  return 'No';
}

function parseSpecialFeatures(sensors: string, bodyOther: string, featuresOther: string): string[] {
  const combined = `${sensors} ${bodyOther} ${featuresOther}`;
  const flags: Array<[RegExp, string]> = [
    [/\bUWB|Ultra\s*Wideband\b/i, 'Ultra Wideband (UWB)'],
    [/\bEmergency\s*SOS|satellite\b/i, 'Satellite / Emergency SOS'],
    [/\bSamsung\s*DeX|Wireless\s*DeX\b/i, 'Samsung DeX'],
    [/\bS\s*Pen|Stylus\b/i, 'Stylus support'],
    [/\bCircle to Search\b/i, 'Circle to Search'],
    [/\bAction\s*button\b/i, 'Action Button'],
    [/\bCamera\s*Control\b/i, 'Camera Control'],
    [/\bBarometer\b/i, 'Barometer'],
    [/\bThermometer|temperature\b/i, 'Temperature sensor'],
    [/\bIR\b|infrared/i, 'Infrared blaster'],
  ];
  return flags.filter(([re]) => re.test(combined)).map(([, label]) => label);
}

function parseYesNo(text: string): boolean {
  const lower = text.trim().toLowerCase();
  if (!lower || lower === 'no' || lower.startsWith('no,')) return false;
  return lower.startsWith('yes') || lower.includes('stereo') || lower.length > 0;
}

/**
 * Computes a normalized comparative score (350..990) for TechCore X's comparator.
 */
export function computePerformanceScore(input: {
  chipset: string;
  maxRamGb: number;
  refreshRateHz: number;
  releaseYear: number;
}): number {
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

  const currentYear = new Date().getUTCFullYear();
  if (input.releaseYear >= currentYear) score += 10;
  else if (input.releaseYear <= currentYear - 4) score -= 35;

  return Math.max(350, Math.min(990, Math.round(score)));
}

export const BOX_CONTENTS_UNSPECIFIED = 'Not specified by manufacturer';

function normalizeBoxItemsFromText(raw: string, isProse = false): string[] {
  const text = cleanText(raw);
  if (!text) return [];

  const looksLikeProse =
    isProse ||
    /[.!?]\s+/.test(text) ||
    /\b(arrives|contains|comes\s+with|ships\s+with|you\s+get|inside\s+the\s+box|in\s+the\s+box|without\s+a)\b/i.test(
      text,
    );

  // Split explicit comma/semicolon lists ("Phone, USB-C cable, SIM tool") cleanly
  if (!looksLikeProse && text.includes(',')) {
    const items = text
      .split(/,|;|\band\b/i)
      .map((s) => s.replace(/^(a|an|the)\s+/i, '').replace(/[.]+$/, '').trim())
      .filter((s) => s.length >= 2 && s.length <= 60);
    if (items.length > 0) return [...new Set(items)];
  }

  // Extract structured accessory mentions from natural-language unboxing prose
  const patterns: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
    [/\b(\d{1,3}\s?W\s+(?:fast\s+|power\s+|wall\s+)?(?:charger|adapter))\b/i, (m) => cleanText(m[1])],
    [/\b((?:power|wall|charging)\s+adapter)\b/i, () => 'Power adapter'],
    [/\b((?:fast\s+)?charger)\b/i, () => 'Charger'],
    [/\b(USB(?:-C|\s+Type-C)(?:\s+to\s+USB(?:-C|-A))?\s+cable)\b/i, () => 'USB-C cable'],
    [/\b(Lightning\s+cable)\b/i, () => 'Lightning cable'],
    [/\b(micro-?USB\s+cable)\b/i, () => 'microUSB cable'],
    [/\b(charging\s+cable|data\s+cable|cable)\b/i, () => 'USB cable'],
    [/\b(SIM(?:\s+card)?\s+(?:eject(?:ion|or)?\s+)?(?:tool|pin)|eject\s+pin)\b/i, () => 'SIM ejection tool'],
    [/\b((?:clear|transparent)(?:\s+(?:protective|silicone|TPU))?\s+case)\b/i, () => 'Clear protective case'],
    [/\b((?:protective|silicone|TPU)\s+case|bumper\s+case|case|cover)\b/i, () => 'Protective case'],
    [/\b(screen\s+protector)\b/i, () => 'Screen protector'],
    [/\b(S\s?Pen|stylus)\b/i, (m) => (/s\s?pen/i.test(m[1]) ? 'S Pen' : 'Stylus')],
    [/\b(earphones|earbuds|headphones|headset)\b/i, () => 'Earphones'],
    [/\b(quick\s+start\s+guide|user\s+manual|documentation|manuals|paperwork)\b/i, () => 'Documentation'],
    [/\b(OTG\s+adapter|USB\s+adapter|3\.5mm\s+adapter)\b/i, (m) => cleanText(m[1])],
  ];

  const found: string[] = [];
  // Skip negative phrases like "no charger in the box" / "without a charger"
  const positiveText = text
    .replace(/\b(no|without|missing|lacks?|not\s+included|doesn'?t\s+include|does\s+not\s+include|omits?)\s+(?:a\s+|an\s+|the\s+)?(?:\d{1,3}\s?W\s+)?(?:charger|power\s+adapter|wall\s+adapter|earphones|headphones|case|cable)\b[^.;,]*/gi, '');

  for (const [re, format] of patterns) {
    const match = positiveText.match(re);
    if (match) {
      const label = format(match);
      if (label === 'USB cable' && found.some((f) => /cable/i.test(f))) continue;
      if (label === 'Charger' && found.some((f) => /charger|adapter/i.test(f))) continue;
      if (label === 'Power adapter' && found.some((f) => /charger|adapter/i.test(f))) continue;
      if (label === 'Protective case' && found.includes('Clear protective case')) continue;
      if (!found.includes(label)) found.push(label);
    }
  }

  return found;
}

/**
 * Extracts the GSMArena review URL from a device specification HTML page so
 * we can look up the official "Unboxing / In the box" section.
 */
export function extractReviewPath(specHtml: string): string | null {
  const $ = loadHtml(specHtml);
  const href = cleanText(
    $('li.article-info-meta-link-review a, .article-info-meta a[href*="-review-"]')
      .first()
      .attr('href'),
  );
  return href ? href.replace(/^\/+/, '') : null;
}

/**
 * Extracts a clean array of included accessories from a GSMArena review HTML page.
 */
export function parseBoxContentsFromReviewHtml(reviewHtml: string): string[] {
  const $ = loadHtml(reviewHtml);
  const candidateParagraphs: string[] = [];

  $('#review-body h2, #review-body h3').each((_, el) => {
    const heading = cleanText($(el).text()).toLowerCase();
    if (/unbox|in the box|box content|retail box|package contents/.test(heading)) {
      let next = $(el).next();
      let hops = 0;
      while (next.length > 0 && hops < 4 && !/^h[1-3]$/i.test(next.get(0)?.tagName ?? '')) {
        if (next.get(0)?.tagName?.toLowerCase() === 'p' || next.get(0)?.tagName?.toLowerCase() === 'ul') {
          candidateParagraphs.push(cleanText(next.text()));
        }
        next = next.next();
        hops++;
      }
    }
  });

  if (candidateParagraphs.length === 0) {
    $('#review-body p').each((_, el) => {
      const txt = cleanText($(el).text());
      if (/\b(in the box|retail box|arrives in|box contains|comes with|ships with)\b/i.test(txt) && txt.length < 700) {
        candidateParagraphs.push(txt);
      }
    });
  }

  const items: string[] = [];
  for (const para of candidateParagraphs) {
    for (const item of normalizeBoxItemsFromText(para, true)) {
      if (!items.includes(item)) items.push(item);
    }
  }
  return items;
}

/**
 * Builds a clean model display title avoiding brand duplication
 * (e.g. brand="Redmi", model="Redmi Note 18 Pro (China)" -> "Redmi Note 18 Pro (China)").
 */
export function formatDisplayModelTitle(brandName: string, modelName: string): string {
  const cleanBrand = cleanText(brandName);
  const cleanModel = cleanText(modelName);
  if (!cleanModel) return cleanBrand;
  if (!cleanBrand) return cleanModel;
  const escaped = cleanBrand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`^${escaped}(?:\\s|$|[-–])`, 'i').test(cleanModel)) {
    return cleanModel;
  }
  return `${cleanBrand} ${cleanModel}`;
}

/**
 * Extracts the target year and 0-indexed month of a device when only month/year is known.
 */
export function parseTargetMonthYear(device: DeviceDto): { year: number; month: number } | null {
  const candidates = [
    extractActualReleasedClause(device.specs?.summary?.status_raw ?? ''),
    device.released_date ?? device.specs?.summary?.released_date ?? '',
    device.announced_date || device.specs?.summary?.announced_date || '',
    device.releaseDate ?? '',
  ];
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && isValidReleaseYear(parsed.year)) {
      return { year: parsed.year, month: parsed.month };
    }
  }
  return null;
}

/**
 * Finds a linked official GSMArena news article on the device spec page to resolve
 * the real announcement/release day when Status and Announced omit the day.
 * Strictly ignores user comments (.upost, #all-opinions, .user-thread), RSS, and generic test guides.
 */
export function extractLinkedNewsArticleCandidate(
  specHtml: string,
  targetYear: number,
  targetMonthZeroIdx: number,
): { exactDateDDMMYYYY?: string; articlePath?: string } {
  const $ = loadHtml(specHtml);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const candidates: Array<{ href: string; score: number; inlineText: string }> = [];

  $('a[href*="-news-"]').each((_, el) => {
    const $a = $(el);
    if ($a.closest('.upost, #all-opinions, .user-thread, header, footer').length > 0) return;
    const href = cleanText($a.attr('href'));
    if (!href || !/-news-\d+\.php(?:[?#]|$)/i.test(href)) return;
    if (/rss-news-reviews|how_we_test|battery_life_test|glossary/i.test(href)) return;

    const $container = $a.closest('.news-item, li, .related-news, .module-news, div');
    const inlineText = cleanText($container.text());
    const text = cleanText($a.text());
    const combined = `${href} ${text}`;

    // Check if an exact same-month/year date is already rendered alongside this news link
    const parsedInline = parseDateComponents(inlineText);
    if (
      parsedInline &&
      parsedInline.hasMonth &&
      parsedInline.hasDay &&
      parsedInline.year === targetYear &&
      parsedInline.month === targetMonthZeroIdx
    ) {
      candidates.push({ href, score: 100, inlineText });
      return;
    }

    let score = 0;
    if (/\b(announce|announced|launch|launched|official|release|released|unveil|debut|goes?\s+official|arrives?)\b/i.test(combined)) {
      score += 10;
    }
    if ($a.closest('.related-news, #news-list, .module-news').length > 0) {
      score += 5;
    }
    candidates.push({ href: href.replace(/^\/+/, ''), score, inlineText });
  });

  if (candidates.length === 0) return {};
  candidates.sort((a, b) => b.score - a.score);

  const best = candidates[0];
  const parsedBestInline = parseDateComponents(best.inlineText);
  if (
    parsedBestInline &&
    parsedBestInline.hasMonth &&
    parsedBestInline.hasDay &&
    parsedBestInline.year === targetYear &&
    parsedBestInline.month === targetMonthZeroIdx
  ) {
    return {
      exactDateDDMMYYYY: `${pad2(parsedBestInline.day)}/${pad2(parsedBestInline.month + 1)}/${parsedBestInline.year}`,
    };
  }

  return { articlePath: best.href };
}

/**
 * Extracts the exact publication day from a GSMArena news article HTML if it matches
 * the requested year and 0-indexed month (ignoring user comment timestamps).
 */
export function extractSameMonthDayFromArticleHtml(
  articleHtml: string,
  targetYear: number,
  targetMonthZeroIdx: number,
): string | null {
  const $ = loadHtml(articleHtml);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const rawDates: string[] = [];

  const ldDate = articleHtml.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1];
  if (ldDate) rawDates.push(ldDate);

  const metaPub = $('meta[property="article:published_time"]').first().attr('content');
  if (metaPub) rawDates.push(metaPub);

  $('.article-info-meta .meta-item-time, span.dtreviewed, .article-info time').each((_, el) => {
    const $el = $(el);
    if ($el.closest('.upost, #all-opinions, .user-thread').length > 0) return;
    const txt = cleanText($el.attr('datetime') || $el.text());
    if (txt) rawDates.push(txt);
  });

  for (const raw of rawDates) {
    const parsed = parseDateComponents(raw);
    if (
      parsed &&
      parsed.hasMonth &&
      parsed.hasDay &&
      parsed.year === targetYear &&
      parsed.month === targetMonthZeroIdx
    ) {
      return `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year}`;
    }
  }

  return null;
}

/**
 * Parses a full GSMArena device page HTML into the 58-field DeviceDto + deviceType + granular `specs`.
 */
export function parseDeviceDetailHtml(
  html: string,
  slug: string,
  options?: {
    hintBrandSlug?: string;
    deviceType?: DeviceTypeKey;
    regionalVariantNote?: string;
    isLatest?: boolean;
    allowDynamicBrand?: boolean;
  },
): DeviceDto | null {
  const $ = loadHtml(html);
  const rawTitle = cleanText($('h1.specs-phone-name-title').first().text());
  if (!rawTitle) return null;

  const brand: BrandDefinition | null =
    options?.allowDynamicBrand === false
      ? resolveSupportedBrand(rawTitle, options?.hintBrandSlug)
      : resolveBrandOrDynamic(rawTitle, options?.hintBrandSlug);
  if (!brand) return null;

  const modelName = normalizeModelName(rawTitle, brand);
  const $photoImg = $('.specs-photo-main img').first();
  const rawPhotoSrc =
    pickBestSrcsetUrl($photoImg.attr('srcset')) ||
    cleanText($photoImg.attr('data-src')) ||
    cleanText($photoImg.attr('src')) ||
    cleanText($('meta[property="og:image"]').first().attr('content'));
  const imageUrl = normalizeHighResImageUrl(rawPhotoSrc);
  const pageText = cleanText($('#specs-list').text());

  const specByAttr = new Map<string, string>();
  const specLinesByAttr = new Map<string, string[]>();
  const specByLabel = new Map<string, string>();

  $('#specs-list table tr').each((_, row) => {
    const $row = $(row);
    const label = cleanText($row.find('td.ttl').first().text()).toLowerCase();
    const $nfo = $row.find('td.nfo').first();
    if ($nfo.length === 0) return;

    const rawHtml = $nfo.html() ?? '';
    const lines = rawHtml
      .split(/<br\s*\/?>/gi)
      .map((fragment) => cleanText(loadHtml(`<div>${fragment}</div>`)('div').text()))
      .filter(Boolean);
    const valueText = lines.join(', ');

    const dataSpec = cleanText($nfo.attr('data-spec')).toLowerCase();
    if (dataSpec && !specByAttr.has(dataSpec)) {
      specByAttr.set(dataSpec, valueText);
      specLinesByAttr.set(dataSpec, lines);
    }
    if (label && !specByLabel.has(label)) {
      specByLabel.set(label, valueText);
    }
  });

  const getSpec = (attrs: string[], labels: string[] = []): string => {
    for (const a of attrs) {
      const val = specByAttr.get(a);
      if (val) return val;
    }
    for (const l of labels) {
      const val = specByLabel.get(l);
      if (val) return val;
    }
    return '';
  };

  const getLines = (attr: string): string[] => specLinesByAttr.get(attr) ?? [];

  const yearText = getSpec(['year'], ['announced']);
  const statusText = getSpec(['status'], ['status']);
  const releaseYear = parseReleaseYear(yearText, statusText);
  const announcedDate = parseAnnouncedDate(yearText);
  const releasedDate = parseReleasedDate(statusText);
  const status = parseDeviceStatus(statusText);

  const bands2G = getSpec(['net2g'], ['2g bands']);
  const bands3G = getSpec(['net3g'], ['3g bands']);
  const bands4G = getSpec(['net4g'], ['4g bands']);
  const bands5G = getSpec(['net5g'], ['5g bands']) || 'No';

  const dimensions = getSpec(['dimensions'], ['dimensions']);
  const { lengthMm, widthMm, thicknessMm } = parseDimensionsMm(dimensions);
  const weightText = getSpec(['weight'], ['weight']);
  const weightGrams = parseFirstInt(weightText, /(\d{2,4})\s*g\b/i);
  const buildMaterials = getSpec(['build'], ['build']);
  const bodyOther = getSpec(['bodyother']);
  const ipRating = parseIpRating(bodyOther, buildMaterials);
  const simType = getSpec(['sim'], ['sim']);

  const displayType = getSpec(['displaytype'], ['type']);
  const displaySizeText = getSpec(['displaysize'], ['size']);
  const displaySizeInches = parseFirstFloat(displaySizeText, /(\d+(?:\.\d+)?)\s*inches?/i);
  const displayResText = getSpec(['displayresolution'], ['resolution']);
  const displayPpi = parseFirstInt(displayResText, /~?(\d{2,4})\s*ppi/i);
  const resolutionMatch = displayResText.match(/(\d{3,4}\s*x\s*\d{3,4}\s*pixels?)/i);
  const displayResolution = resolutionMatch ? cleanText(resolutionMatch[1]) : displayResText;
  const refreshRateHz = parseRefreshRate(displayType);
  const peakBrightnessNits = parsePeakBrightness(displayType);
  const displayProtection = getSpec(['displayprotection'], ['protection']);
  const displayFeatures = parseDisplayFeatures(displayType);

  const rawOs = getSpec(['os'], ['os']);
  const osAndUi = sanitizeOs(rawOs, brand.slug);
  const chipset = getSpec(['chipset'], ['chipset']);
  const { chipsetCode, processNm } = parseChipsetDetails(chipset);
  const cpuArchitecture = getSpec(['cpu'], ['cpu']);
  const cpuIsa = inferCpuIsa(chipset, cpuArchitecture);
  const gpu = getSpec(['gpu'], ['gpu']);
  const antutuScore = parseAntutuScore(pageText);

  const cardSlot = getSpec(['memoryslot'], ['card slot']) || 'No';
  const memoryVariants = getSpec(['internalmemory'], ['internal']);
  const memoryOther = getSpec(['memoryother']);
  const memDetails = parseMemoryDetails(memoryVariants, memoryOther);

  const rearCameraLines = getLines('cam1modules');
  const mainCameras = getSpec(['cam1modules'], ['single', 'dual', 'triple', 'quad', 'penta']);
  const rearLenses = parseCameraLenses(rearCameraLines.length ? rearCameraLines : [mainCameras]);
  const rearFeatures = getSpec(['cam1features'], ['features']);
  const mainCameraMp = parsePrimaryMp(mainCameras);
  const mainVideo = getSpec(['cam1video'], ['video']);

  const frontCameraLines = getLines('cam2modules');
  const selfieCamera = getSpec(['cam2modules']);
  const frontLenses = parseCameraLenses(frontCameraLines.length ? frontCameraLines : [selfieCamera]);
  const frontFeatures = getSpec(['cam2features']);
  const selfieCameraMp = parsePrimaryMp(selfieCamera);
  const selfieVideo = getSpec(['cam2video']);
  const videoFeatures = parseVideoFeatures(mainVideo, selfieVideo);

  const loudspeaker = getSpec(['loudspeaker'], ['loudspeaker']);
  const audioJack = getSpec(['audiojack'], ['3.5mm jack']);
  const stereoSpeakers = /stereo/i.test(loudspeaker);
  const headphoneJack = audioJack.toLowerCase().startsWith('yes');

  const wifi = getSpec(['wlan'], ['wlan']);
  const bluetooth = getSpec(['bluetooth'], ['bluetooth']);
  const gps = getSpec(['gps'], ['positioning']);
  const nfcText = getSpec(['nfc'], ['nfc']);
  const nfc = nfcText ? !/^no\b/i.test(nfcText) : false;
  const irText = getSpec(['infrared'], ['infrared port']);
  const infrared = irText ? parseYesNo(irText) : false;
  const usb = getSpec(['usb'], ['usb']);
  const audioCodecs = parseAudioCodecs(loudspeaker, bodyOther, bluetooth);

  const sensors = getSpec(['sensors'], ['sensors']);
  const fingerprint = parseFingerprint(sensors);
  const featuresOther = getSpec(['featuresother']);
  const specialFeatures = parseSpecialFeatures(sensors, bodyOther, featuresOther);

  const batteryDesc = getSpec(['batdescription1'], ['type']);
  const batteryMah = parseFirstInt(batteryDesc, /(\d{3,5})\s*mAh/i);
  const batteryType = parseBatteryType(batteryDesc);
  const chargingText = getSpec(['charging'], ['charging']);
  const wiredChargingW = parseWiredChargingW(chargingText);
  const wirelessChargingW = parseWirelessChargingW(chargingText);
  const reverseCharging = parseReverseCharging(chargingText);

  const rawBoxContents = getSpec(
    ['boxcontents'],
    ['in the box', 'box contents', 'contenido de la caja', 'retail box', 'included accessories'],
  );
  const boxContentsItems = normalizeBoxItemsFromText(rawBoxContents);
  const boxContents =
    boxContentsItems.length > 0
      ? boxContentsItems.join(', ')
      : rawBoxContents || BOX_CONTENTS_UNSPECIFIED;
  const normalizedBoxContentsArray = normalizeBoxContentsArray(
    undefined,
    boxContentsItems,
    boxContents,
  );

  const { timestampMs: releaseTimestampMs } = parseExactReleaseTimestamp(
    announcedDate,
    releasedDate,
    statusText,
  );

  const deviceType: DeviceTypeKey =
    options?.deviceType ??
    (displaySizeInches >= 8.2 &&
    !/\b(fold\d*|flip\d*|razr\d*|mate\s*x\d*|magic\s*v\d*|find\s*n\d*|open|duo\d*|tri\d*|phantom\s*v)\b/i.test(
      rawTitle,
    )
      ? 'tablet'
      : detectDeviceType(rawTitle));

  const currentYear = new Date().getUTCFullYear();
  const isLatest = options?.isLatest ?? releaseYear >= currentYear - 1;

  const performanceScore = computePerformanceScore({
    chipset,
    maxRamGb: memDetails.maxRamGb,
    refreshRateHz,
    releaseYear,
  });

  const displayTitle = formatDisplayModelTitle(brand.name, modelName);

  const summaryOverview = [
    displayTitle,
    deviceType === 'tablet' ? 'Tablet' : 'Smartphone',
    displaySizeInches > 0 ? `${displaySizeInches}"` : '',
    chipset || '',
    batteryMah > 0 ? `${batteryMah} mAh` : '',
    osAndUi || '',
  ]
    .filter(Boolean)
    .join(' • ');

  const specs: DetailedSpecsDto = {
    summary: {
      overview: summaryOverview,
      announced_date: announcedDate,
      released_date: releasedDate,
      status,
      status_raw: statusText,
    },
    body: {
      dimensions,
      length_mm: lengthMm,
      width_mm: widthMm,
      thickness_mm: thicknessMm,
      weight_grams: weightGrams,
      build_materials: buildMaterials,
      ip_rating: ipRating,
      sim_type: simType,
    },
    display: {
      panel_type: displayType,
      size_inches: displaySizeInches,
      resolution: displayResolution,
      ppi: displayPpi,
      refresh_rate_hz: refreshRateHz,
      peak_brightness_nits: peakBrightnessNits,
      protection: displayProtection,
      features: displayFeatures,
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
      antutu_score: antutuScore,
    },
    memory: {
      variants: memDetails.variants,
      ram_options: memDetails.ramOptions,
      storage_options: memDetails.storageOptions,
      storage_type: memDetails.storageType,
      ram_type: memDetails.ramType,
      card_slot: cardSlot,
    },
    cameras: {
      rear: rearLenses,
      rear_features: rearFeatures,
      front: frontLenses,
      front_features: frontFeatures,
    },
    video: {
      rear_resolutions: mainVideo,
      front_resolutions: selfieVideo,
      features: videoFeatures,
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
      infrared,
    },
    battery: {
      capacity_mah: batteryMah,
      battery_type: batteryType,
      wired_charging: parseWiredChargingText(chargingText),
      wireless_charging: parseWirelessChargingText(chargingText),
      reverse_charging: reverseCharging,
      usb_port: usb,
      adapter_power_w: wiredChargingW,
    },
    extras: {
      sensors,
      fingerprint,
      special_features: specialFeatures,
      box_contents: boxContents,
      box_contents_items: boxContentsItems,
    },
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
    regional_variant_note: options?.regionalVariantNote || 'Global',
    specs,
  };
}

/**
 * Formats a release date strictly preserving real precision from GSMArena:
 * - Exact day/month/year (Released -> Announced -> Exp. release) -> "DD/MM/YYYY" (e.g. "22/12/2026").
 * - Month + year only -> "MM/YYYY" (e.g. "12/2026") — NEVER fabricates day "01".
 * - Year only (within [2000, currentYear]) -> "YYYY" — NEVER fabricates "01/01/YYYY".
 */
export function formatReleaseDateDDMMYYYY(
  announcedDate: string,
  releasedDate = '',
  statusRaw = '',
  fallbackYear = 0,
): string {
  const candidates = [
    extractActualReleasedClause(statusRaw),
    releasedDate,
    announcedDate,
    extractExpectedReleaseClause(statusRaw),
    statusRaw,
  ];
  const pad2 = (n: number) => String(n).padStart(2, '0');

  // Pass 1: exact day/month/year (prioritizing actual Released over Announced over Exp. release)
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && parsed.hasDay && isValidReleaseYear(parsed.year)) {
      return `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year}`;
    }
  }

  // Pass 2: month/year only -> MM/YYYY (NEVER invent day "01")
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && parsed.hasMonth && isValidReleaseYear(parsed.year)) {
      return `${pad2(parsed.month + 1)}/${parsed.year}`;
    }
  }

  // Pass 3: year only (strictly within [2000, currentYear])
  for (const c of candidates) {
    const parsed = parseDateComponents(c);
    if (parsed && isValidReleaseYear(parsed.year)) {
      return String(parsed.year);
    }
  }

  return isValidReleaseYear(fallbackYear) ? String(fallbackYear) : '';
}

/**
 * Returns true only when the device actually carries a real day in its release/announcement metadata
 * (distinguishing e.g. "25/12/2026" from a padded "01/12/2026" summary).
 */
export function hasExactReleaseDay(device: DeviceDto): boolean {
  if (/^\d{2}\/\d{2}\/\d{4}$/.test((device.releaseDate ?? '').trim())) {
    return true;
  }
  return parseExactReleaseTimestamp(
    device.announced_date || device.specs?.summary?.announced_date || '',
    device.released_date ?? device.specs?.summary?.released_date ?? '',
    device.specs?.summary?.status_raw ?? '',
  ).hasDay;
}

/**
 * Returns a clean, deduplicated array of box contents items, falling back to
 * [BOX_CONTENTS_UNSPECIFIED] when not specified by the manufacturer.
 */
export function normalizeBoxContentsArray(
  topLevel?: string[],
  specItems?: string[],
  specText?: string,
): string[] {
  const fromList = (list?: string[]): string[] => {
    if (!Array.isArray(list)) return [];
    const out: string[] = [];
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
    const split = rawText
      .split(/,|;/)
      .map((s) => cleanText(s))
      .filter((s) => s.length >= 2);
    if (split.length > 0) return [...new Set(split)];
  }

  return [BOX_CONTENTS_UNSPECIFIED];
}

export function formatDisplaySizeLabel(displaySizeInches: number): string {
  if (!Number.isFinite(displaySizeInches) || displaySizeInches <= 0) return '';
  const formatted = Number.isInteger(displaySizeInches)
    ? String(displaySizeInches)
    : String(Math.round(displaySizeInches * 100) / 100);
  return `${formatted}"`;
}

export function formatBatteryLabel(batteryMah: number): string {
  if (!Number.isFinite(batteryMah) || batteryMah <= 0) return '';
  return `${Math.round(batteryMah)} mAh`;
}

/**
 * Converts a DD/MM/YYYY (or MM/YYYY or YYYY) release date strictly into a comparable
 * YYYYMMDD integer for deterministic newest -> oldest sorting.
 */
export function releaseDateToSortableInt(device: DeviceDto): number {
  const formatted =
    formatReleaseDateDDMMYYYY(
      device.announced_date || device.specs?.summary?.announced_date || '',
      device.released_date ?? device.specs?.summary?.released_date ?? '',
      device.specs?.summary?.status_raw ?? '',
      0,
    ) ||
    device.releaseDate ||
    (isValidReleaseYear(device.release_year) ? String(device.release_year) : '');

  const dmy = formatted.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    const day = Number.parseInt(dmy[1], 10);
    const month = Number.parseInt(dmy[2], 10);
    const year = Number.parseInt(dmy[3], 10);
    return year * 10000 + month * 100 + day;
  }

  const my = formatted.match(/^(\d{2})\/(\d{4})$/);
  if (my) {
    const month = Number.parseInt(my[1], 10);
    const year = Number.parseInt(my[2], 10);
    return year * 10000 + month * 100;
  }

  const yr = formatted.match(/^(\d{4})$/);
  if (yr) {
    return Number.parseInt(yr[1], 10) * 10000;
  }

  const ts =
    device.release_timestamp_ms && device.release_timestamp_ms > 0
      ? device.release_timestamp_ms
      : parseExactReleaseTimestamp(
          device.announced_date,
          device.released_date ?? device.specs?.summary?.released_date ?? '',
          device.specs?.summary?.status_raw ?? '',
        ).timestampMs;
  if (ts > 0) {
    const dt = new Date(ts);
    return dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
  }

  return 0;
}

export function withFormattedListingFields(device: DeviceDto): DeviceDto {
  const displaySize = device.displaySize || formatDisplaySizeLabel(device.display_size_inches);
  const battery = device.battery || formatBatteryLabel(device.battery_mah);
  const rawRelease =
    formatReleaseDateDDMMYYYY(
      device.announced_date || device.specs?.summary?.announced_date || '',
      device.released_date ?? device.specs?.summary?.released_date ?? '',
      device.specs?.summary?.status_raw ?? '',
      device.release_year,
    ) ||
    formatReleaseDateDDMMYYYY(device.releaseDate || '', '', '', device.release_year) ||
    '';
  const hdImage = normalizeHighResImageUrl(device.image_url ?? device.imageUrl);
  const boxContents = device.specs
    ? normalizeBoxContentsArray(
        device.boxContents,
        device.specs.extras.box_contents_items,
        device.specs.extras.box_contents,
      )
    : device.boxContents;

  return {
    ...device,
    image_url: hdImage,
    imageUrl: hdImage,
    displaySize,
    battery,
    releaseDate: rawRelease,
    ...(boxContents !== undefined ? { boxContents } : {}),
  };
}

export function isCancelledUnannouncedPrototype(device: DeviceDto): boolean {
  const statusRaw = (device.specs?.summary?.status_raw ?? '').toLowerCase();
  const announced = (device.announced_date || '').toLowerCase();
  const combined = `${statusRaw} ${announced}`;
  const hasRealDate = isValidReleaseYear(device.release_year) || (device.release_timestamp_ms ?? 0) > 0;
  const hasHardware = device.display_size_inches > 0 || device.battery_mah > 0;

  // Exclude cancelled / unannounced / rumored prototypes with no display and no battery
  if (
    (device.status === 'rumored' || /\bcancell?ed\b|\bnot\s+(?:officially\s+)?announced\b|\brumou?red\b/i.test(combined)) &&
    !hasHardware
  ) {
    return true;
  }
  // Also exclude shell entries that have neither a release date nor display/battery specs
  if (!hasRealDate && !hasHardware) {
    return true;
  }
  return false;
}

/**
 * Builds an instant lightweight DeviceDto from a listing summary tooltip with zero extra HTTP calls.
 * Extracts dates STRICTLY from "Announced"/"Released" clauses (never from the model name).
 */
export function buildSummaryDeviceDto(
  summary: RawDeviceSummary,
  options?: { isLatest?: boolean; regionalVariantNote?: string },
): DeviceDto {
  const tip = summary.tooltip || '';
  const announcedClause = tip.match(/\bAnnounced\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? '';
  const releasedClause =
    tip.match(/\b(?:Released|Exp\.\s*release)\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? '';
  const announcedDate = parseAnnouncedDate(announcedClause);
  const statusClause = releasedClause ? `Released ${cleanText(releasedClause)}` : '';
  const releasedDate = parseReleasedDate(statusClause);
  const releaseYear = parseReleaseYear(announcedClause, statusClause);
  const displaySizeInches = parseFirstFloat(tip, /(\d+(?:\.\d+)?)\s*[\u2033"\u201d]?\s*(?:inch(?:es)?\s*)?display/i);
  const chipsetMatch = tip.match(/display,\s*([^,]+?)\s+chipset/i);
  const chipset = chipsetMatch ? cleanText(chipsetMatch[1]) : '';
  const batteryMah = parseFirstInt(tip, /(\d{3,5})\s*mAh\s+battery/i);
  const maxRamGb = parseFirstInt(tip, /(\d{1,2})\s*GB\s*RAM/i);
  const storageMatch = tip.match(/(\d{2,4}\s*GB|\d\s*TB)\s+storage/i);
  const memoryVariants = storageMatch
    ? `${maxRamGb > 0 ? `${maxRamGb}GB / ` : ''}${cleanText(storageMatch[1])}`
    : '';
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
    status: isRumoredOrCancelled ? 'rumored' : isUpcoming ? 'upcoming' : 'available',
    is_latest: options?.isLatest ?? false,
    image_url: normalizeHighResImageUrl(summary.imageUrl),
    imageUrl: normalizeHighResImageUrl(summary.imageUrl),
    accent_hex: summary.accentHex,
    camera_style: summary.cameraStyle,
    performance_score: computePerformanceScore({
      chipset,
      maxRamGb,
      refreshRateHz: 60,
      releaseYear,
    }),
    bands_2g: '',
    bands_3g: '',
    bands_4g: '',
    bands_5g: /\b5g\b/i.test(summary.modelName) ? 'Yes' : 'No',
    wifi: '',
    bluetooth: '',
    nfc: false,
    gps: '',
    usb: '',
    infrared: false,
    dimensions: '',
    weight_grams: 0,
    build_materials: '',
    ip_rating: '',
    sim_type: '',
    display_type: '',
    display_size_inches: displaySizeInches,
    display_resolution: '',
    display_ppi: 0,
    refresh_rate_hz: 60,
    peak_brightness_nits: 0,
    display_protection: '',
    os_and_ui: '',
    chipset,
    cpu_architecture: '',
    gpu: '',
    card_slot: 'No',
    memory_variants: memoryVariants,
    max_ram_gb: maxRamGb,
    storage_type: '',
    main_cameras: '',
    main_camera_mp: 0,
    main_video: '',
    selfie_camera: '',
    selfie_camera_mp: 0,
    selfie_video: '',
    stereo_speakers: false,
    headphone_jack: false,
    fingerprint: '',
    sensors: '',
    battery_mah: batteryMah,
    battery_type: '',
    wired_charging_w: 0,
    wireless_charging_w: 0,
    reverse_charging: 'No',
    regional_variant_note: options?.regionalVariantNote || 'Global',
  };
}
