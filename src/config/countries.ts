export interface CountryMeta {
  code: string;
  regionGroup: string;
  simVariantHint: string;
}

/**
 * Aligned with com.techcorex.app.domain.model.CountryCatalog (Countries.kt).
 */
export const COUNTRIES: Record<string, CountryMeta> = {
  US: { code: 'US', regionGroup: 'NA', simVariantHint: 'Dual eSIM / US mmWave' },
  MX: { code: 'MX', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  ES: { code: 'ES', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  BR: { code: 'BR', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (Anatel)' },
  PT: { code: 'PT', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  AR: { code: 'AR', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  CO: { code: 'CO', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  CL: { code: 'CL', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  PE: { code: 'PE', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  VE: { code: 'VE', regionGroup: 'LATAM', simVariantHint: 'Dual Nano-SIM (LATAM)' },
  DO: { code: 'DO', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (Global)' },
  EC: { code: 'EC', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  GT: { code: 'GT', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  CR: { code: 'CR', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  PA: { code: 'PA', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  UY: { code: 'UY', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  PY: { code: 'PY', regionGroup: 'LATAM', simVariantHint: 'Nano-SIM + eSIM (LATAM)' },
  BO: { code: 'BO', regionGroup: 'LATAM', simVariantHint: 'Dual Nano-SIM' },
  CA: { code: 'CA', regionGroup: 'NA', simVariantHint: 'Nano-SIM + eSIM (NA)' },
  GB: { code: 'GB', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (UK/EU)' },
  DE: { code: 'DE', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  FR: { code: 'FR', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  IT: { code: 'IT', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  NL: { code: 'NL', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  PL: { code: 'PL', regionGroup: 'EU', simVariantHint: 'Nano-SIM + eSIM (EU)' },
  CN: { code: 'CN', regionGroup: 'CN', simVariantHint: 'Dual Nano-SIM (CN)' },
  JP: { code: 'JP', regionGroup: 'APAC', simVariantHint: 'Nano-SIM + eSIM (JP FeliCa)' },
  KR: { code: 'KR', regionGroup: 'APAC', simVariantHint: 'Nano-SIM + eSIM (KR)' },
  IN: { code: 'IN', regionGroup: 'IN', simVariantHint: 'Dual Nano-SIM (IN)' },
  ID: { code: 'ID', regionGroup: 'APAC', simVariantHint: 'Dual Nano-SIM (ID)' },
  PH: { code: 'PH', regionGroup: 'APAC', simVariantHint: 'Dual Nano-SIM (APAC)' },
  TH: { code: 'TH', regionGroup: 'APAC', simVariantHint: 'Dual Nano-SIM (APAC)' },
  AU: { code: 'AU', regionGroup: 'APAC', simVariantHint: 'Nano-SIM + eSIM (AU)' },
  NZ: { code: 'NZ', regionGroup: 'APAC', simVariantHint: 'Nano-SIM + eSIM (ANZ)' },
  SG: { code: 'SG', regionGroup: 'APAC', simVariantHint: 'Nano-SIM + eSIM (SG)' },
  AE: { code: 'AE', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM + eSIM (MEA)' },
  SA: { code: 'SA', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM + eSIM (MEA)' },
  ZA: { code: 'ZA', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM (MEA)' },
  EG: { code: 'EG', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM (MEA)' },
  NG: { code: 'NG', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM (MEA)' },
  TR: { code: 'TR', regionGroup: 'MEA', simVariantHint: 'Nano-SIM + eSIM (TR)' },
  AO: { code: 'AO', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM (MEA)' },
  MZ: { code: 'MZ', regionGroup: 'MEA', simVariantHint: 'Dual Nano-SIM (MEA)' },
};

export function resolveRegionalNote(countryCode?: string): string {
  if (!countryCode) return 'Global';
  const normalized = countryCode.trim().toUpperCase();
  const found = COUNTRIES[normalized];
  if (!found) return 'Global';
  return `${found.regionGroup} (${found.code}) • ${found.simVariantHint}`;
}
