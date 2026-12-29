import { load as loadHtml } from 'cheerio/slim';
import {
  normalizeModelName,
  resolveSupportedBrand,
  type BrandDefinition,
} from '../config/brands.js';
import type { DeviceDto, DeviceStatusKey, RawDeviceSummary } from '../types/dto.js';

function cleanText(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseReleaseYear(yearText: string, statusText: string): number {
  const yearMatch =
    yearText.match(/\b(20\d{2}|199\d)\b/) ?? statusText.match(/\b(20\d{2}|199\d)\b/);
  if (yearMatch) return Number(yearMatch[1]);
  return new Date().getUTCFullYear();
}

function parseAnnouncedDate(yearText: string, statusText: string): string {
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
  return '';
}

function parseDeviceStatus(statusText: string): DeviceStatusKey {
  const lower = statusText.toLowerCase();
  if (lower.includes('rumored') || lower.includes('cancelled')) return 'rumored';
  if (lower.includes('coming soon') || lower.includes('exp. release') || lower.includes('not announced')) {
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

function parseIpRating(bodyOther: string, build: string): string {
  const combined = `${bodyOther} ${build}`;
  const match = combined.match(/\b(IP\d{2}[A-Z]?)\b/i);
  return match ? match[1].toUpperCase() : '';
}

function parseMaxRamGb(internalMemory: string): number {
  const matches = [...internalMemory.matchAll(/\b(\d{1,2})\s*GB\s*RAM\b/gi)];
  if (matches.length === 0) return 0;
  return Math.max(...matches.map((m) => Number.parseInt(m[1], 10)));
}

function parseStorageType(internalMemory: string, memoryOther: string): string {
  const combined = `${internalMemory} ${memoryOther}`;
  const match = combined.match(/\b(NVMe|UFS\s*\d(?:\.\d)?|eMMC\s*\d(?:\.\d)?)\b/i);
  return match ? cleanText(match[1]) : '';
}

function parsePrimaryMp(cameraText: string): number {
  const matches = [...cameraText.matchAll(/\b(\d{1,3})\s*MP\b/gi)];
  if (matches.length === 0) return 0;
  return Number.parseInt(matches[0][1], 10);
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

  const currentYear = new Date().getUTCFullYear();
  if (input.releaseYear >= currentYear) score += 10;
  else if (input.releaseYear <= currentYear - 4) score -= 35;

  return Math.max(350, Math.min(990, Math.round(score)));
}

/**
 * Parses a full GSMArena device page HTML into the exact 58-field DeviceDto.
 */
export function parseDeviceDetailHtml(
  html: string,
  slug: string,
  options?: {
    hintBrandSlug?: string;
    regionalVariantNote?: string;
    isLatest?: boolean;
  },
): DeviceDto | null {
  const $ = loadHtml(html);
  const rawTitle = cleanText($('h1.specs-phone-name-title').first().text());
  if (!rawTitle) return null;

  const brand: BrandDefinition | null = resolveSupportedBrand(rawTitle, options?.hintBrandSlug);
  if (!brand) return null;

  const modelName = normalizeModelName(rawTitle, brand);
  const imageUrl = cleanText($('.specs-photo-main img').first().attr('src')) || null;

  const specByAttr = new Map<string, string>();
  const specByLabel = new Map<string, string>();

  $('#specs-list table tr').each((_, row) => {
    const $row = $(row);
    const label = cleanText($row.find('td.ttl').first().text()).toLowerCase();
    const $nfo = $row.find('td.nfo').first();
    if ($nfo.length === 0) return;

    const valueHtml = ($nfo.html() ?? '').replace(/<br\s*\/?>/gi, ', ');
    const valueText = cleanText(loadHtml(`<div>${valueHtml}</div>`)('div').text());

    const dataSpec = cleanText($nfo.attr('data-spec')).toLowerCase();
    if (dataSpec && !specByAttr.has(dataSpec)) {
      specByAttr.set(dataSpec, valueText);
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

  const yearText = getSpec(['year'], ['announced']);
  const statusText = getSpec(['status'], ['status']);
  const releaseYear = parseReleaseYear(yearText, statusText);
  const announcedDate = parseAnnouncedDate(yearText, statusText);
  const status = parseDeviceStatus(statusText);

  const bands2G = getSpec(['net2g'], ['2g bands']);
  const bands3G = getSpec(['net3g'], ['3g bands']);
  const bands4G = getSpec(['net4g'], ['4g bands']);
  const bands5G = getSpec(['net5g'], ['5g bands']) || 'No';

  const dimensions = getSpec(['dimensions'], ['dimensions']);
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

  const osAndUi = getSpec(['os'], ['os']);
  const chipset = getSpec(['chipset'], ['chipset']);
  const cpuArchitecture = getSpec(['cpu'], ['cpu']);
  const gpu = getSpec(['gpu'], ['gpu']);

  const cardSlot = getSpec(['memoryslot'], ['card slot']) || 'No';
  const memoryVariants = getSpec(['internalmemory'], ['internal']);
  const memoryOther = getSpec(['memoryother']);
  const maxRamGb = parseMaxRamGb(memoryVariants);
  const storageType = parseStorageType(memoryVariants, memoryOther);

  const mainCameras = getSpec(['cam1modules'], ['single', 'dual', 'triple', 'quad', 'penta']);
  const mainCameraMp = parsePrimaryMp(mainCameras);
  const mainVideo = getSpec(['cam1video'], ['video']);

  const selfieCamera = getSpec(['cam2modules']);
  const selfieCameraMp = parsePrimaryMp(selfieCamera);
  const selfieVideo = getSpec(['cam2video']);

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

  const sensors = getSpec(['sensors'], ['sensors']);
  const fingerprint = parseFingerprint(sensors);

  const batteryDesc = getSpec(['batdescription1'], ['type']);
  const batteryMah = parseFirstInt(batteryDesc, /(\d{3,5})\s*mAh/i);
  const batteryType = parseBatteryType(batteryDesc);
  const chargingText = getSpec(['charging'], ['charging']);
  const wiredChargingW = parseWiredChargingW(chargingText);
  const wirelessChargingW = parseWirelessChargingW(chargingText);
  const reverseCharging = parseReverseCharging(chargingText);

  const currentYear = new Date().getUTCFullYear();
  const isLatest = options?.isLatest ?? releaseYear >= currentYear - 1;

  const performanceScore = computePerformanceScore({
    chipset,
    maxRamGb,
    refreshRateHz,
    releaseYear,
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
    regional_variant_note: options?.regionalVariantNote || 'Global',
  };
}

/**
 * Builds a best-effort DeviceDto from a listing summary tooltip when detail enrichment
 * hits the 9s time budget or upstream rate-limits an individual page.
 */
export function buildSummaryDeviceDto(
  summary: RawDeviceSummary,
  options?: { isLatest?: boolean; regionalVariantNote?: string },
): DeviceDto {
  const tip = summary.tooltip || '';
  const announcedMatch = tip.match(/Announced\s+([A-Za-z]+\s+\d{4})/i);
  const announcedDate = announcedMatch ? cleanText(announcedMatch[1]) : '';
  const releaseYear = parseReleaseYear(announcedDate, tip);
  const displaySizeInches = parseFirstFloat(tip, /(\d+(?:\.\d+)?)[″"]\s*display/i);
  const chipsetMatch = tip.match(/display,\s*([^,]+?)\s+chipset/i);
  const chipset = chipsetMatch ? cleanText(chipsetMatch[1]) : '';
  const batteryMah = parseFirstInt(tip, /(\d{3,5})\s*mAh\s+battery/i);
  const maxRamGb = parseFirstInt(tip, /(\d{1,2})\s*GB\s*RAM/i);
  const storageMatch = tip.match(/(\d{2,4}\s*GB|\d\s*TB)\s+storage/i);
  const memoryVariants = storageMatch
    ? `${maxRamGb > 0 ? `${maxRamGb}GB / ` : ''}${cleanText(storageMatch[1])}`
    : '';
  const isUpcoming = /exp\.\s*release|coming\s*soon|announced/i.test(tip) && !/released/i.test(tip);

  return {
    slug: summary.slug,
    brand_slug: summary.brandSlug,
    brand_name: summary.brandName,
    model_name: summary.modelName,
    release_year: releaseYear,
    announced_date: announcedDate,
    status: isUpcoming ? 'upcoming' : 'available',
    is_latest: options?.isLatest ?? false,
    image_url: summary.imageUrl,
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
