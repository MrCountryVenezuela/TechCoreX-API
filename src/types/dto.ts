export type DeviceStatusKey = 'available' | 'upcoming' | 'rumored';

export interface ApiEnvelope<T> {
  status: boolean;
  data: T;
  timestamp?: string;
  timestamp_ms?: number;
  page?: number;
  total?: number;
  brand?: string;
  cached?: boolean;
  source?: string;
  error?: string;
}

export interface BrandDto {
  slug: string;
  name: string;
  device_count: number;
  accent_hex: string;
  camera_style: number;
  country_origin: string;
}

/**
 * Exact 58-field alignment with com.techcorex.app.data.remote.DeviceDto (RemoteDtos.kt).
 */
export interface DeviceDto {
  slug: string;
  brand_slug: string;
  brand_name: string;
  model_name: string;
  release_year: number;
  announced_date: string;
  status: DeviceStatusKey;
  is_latest: boolean;
  image_url: string | null;
  accent_hex: string | null;
  camera_style: number;
  performance_score: number;
  bands_2g: string;
  bands_3g: string;
  bands_4g: string;
  bands_5g: string;
  wifi: string;
  bluetooth: string;
  nfc: boolean;
  gps: string;
  usb: string;
  infrared: boolean;
  dimensions: string;
  weight_grams: number;
  build_materials: string;
  ip_rating: string;
  sim_type: string;
  display_type: string;
  display_size_inches: number;
  display_resolution: string;
  display_ppi: number;
  refresh_rate_hz: number;
  peak_brightness_nits: number;
  display_protection: string;
  os_and_ui: string;
  chipset: string;
  cpu_architecture: string;
  gpu: string;
  card_slot: string;
  memory_variants: string;
  max_ram_gb: number;
  storage_type: string;
  main_cameras: string;
  main_camera_mp: number;
  main_video: string;
  selfie_camera: string;
  selfie_camera_mp: number;
  selfie_video: string;
  stereo_speakers: boolean;
  headphone_jack: boolean;
  fingerprint: string;
  sensors: string;
  battery_mah: number;
  battery_type: string;
  wired_charging_w: number;
  wireless_charging_w: number;
  reverse_charging: string;
  regional_variant_note: string;
}

export interface RawDeviceSummary {
  slug: string;
  sourcePath: string;
  rawName: string;
  imageUrl: string | null;
  tooltip: string;
  brandSlug: string;
  brandName: string;
  modelName: string;
  accentHex: string;
  cameraStyle: number;
}
