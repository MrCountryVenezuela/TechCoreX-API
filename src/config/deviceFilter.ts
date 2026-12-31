import type { DeviceTypeKey } from '../types/dto.js';

/**
 * Strict exclusion patterns for wearables, audio gear, laptops, TVs, routers, and accessories.
 * Carefully written to avoid false positives on smartphones and tablets.
 */
const EXCLUDED_NAME_PATTERNS: RegExp[] = [
  /\bwatch(es|\d+)?\b/i,
  /\bsmartwatch\d*\b/i,
  /\bband\s*\d*\b/i,
  /\bmi\s*band\b/i,
  /\bgear\s*(s\d|fit|live|iconx|vr|360)?\b/i,
  /\bfit\s*\d+\b/i,
  /\bgalaxy\s*fit\d*\b/i,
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
  /\bxr\s*(headset|glasses|goggles)\b/i,
];

const EXCLUDED_TOOLTIP_PATTERNS: RegExp[] = [
  /\b(smartwatch|fitness\s+band|wireless\s+earbuds|smart\s+ring|laptop|router|television)\b/i,
  /\bwatchos\b/i,
  /\bwear\s*os\b/i,
];

const TABLET_PATTERNS: RegExp[] = [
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
  /\byoga\s*tab\b/i,
];

const EXCLUDED_BRAND_PATTERNS: RegExp[] = [
  /\bblack\s*shark\b/i,
  /\bhmd\b/i,
];

/**
 * Returns true if the listing entry belongs to a removed brand (Black Shark, HMD),
 * or is a wearable, audio device, laptop, TV, router, or accessory that must be
 * strictly excluded from TechCore X endpoints.
 */
export function isExcludedDevice(rawName: string, href = '', tooltip = ''): boolean {
  const combined = `${rawName} ${href.replace(/[-_/.]/g, ' ')}`;
  if (EXCLUDED_BRAND_PATTERNS.some((re) => re.test(combined))) {
    return true;
  }
  if (EXCLUDED_NAME_PATTERNS.some((re) => re.test(combined))) {
    return true;
  }
  if (tooltip && EXCLUDED_TOOLTIP_PATTERNS.some((re) => re.test(tooltip))) {
    return true;
  }
  return false;
}

/**
 * Classifies a valid mobile device strictly as "phone" (including foldables) or "tablet".
 */
export function detectDeviceType(rawName: string, tooltip = ''): DeviceTypeKey {
  if (TABLET_PATTERNS.some((re) => re.test(rawName))) {
    return 'tablet';
  }
  if (tooltip && /\bandroid\s+tablet\b|\bipados\s+tablet\b|\btablet\b/i.test(tooltip)) {
    return 'tablet';
  }
  // Screen size heuristic inside GSMArena listing tooltips (>= 8.2" non-foldable is typically a tablet).
  const sizeMatch = tooltip.match(/(\d+(?:\.\d+)?)[″"]\s*display/i);
  if (
    sizeMatch &&
    !/\b(fold\d*|flip\d*|razr\d*|mate\s*x\d*|magic\s*v\d*|find\s*n\d*|open|duo\d*|tri\d*|phantom\s*v)\b/i.test(
      rawName,
    )
  ) {
    const inches = Number.parseFloat(sizeMatch[1]);
    if (Number.isFinite(inches) && inches >= 8.2) {
      return 'tablet';
    }
  }
  return 'phone';
}
