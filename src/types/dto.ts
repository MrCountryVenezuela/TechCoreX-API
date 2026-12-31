export type DeviceStatusKey = 'available' | 'upcoming' | 'rumored';
export type DeviceTypeKey = 'phone' | 'tablet';

export interface ApiEnvelope<T> {
  status: boolean;
  data: T;
  timestamp?: string;
  timestamp_ms?: number;
  page?: number;
  currentPage?: number;
  totalPages?: number;
  hasNextPage?: boolean;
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

export interface CameraLensDto {
  label: string;
  raw: string;
  megapixels: number;
  aperture: string;
  focal_length_mm: string;
  sensor_size: string;
  ois: boolean;
  lens_type: string;
}

export interface DetailedSpecsDto {
  summary: {
    overview: string;
    announced_date: string;
    released_date: string;
    status: DeviceStatusKey;
    status_raw: string;
  };
  body: {
    dimensions: string;
    length_mm: number;
    width_mm: number;
    thickness_mm: number;
    weight_grams: number;
    build_materials: string;
    ip_rating: string;
    sim_type: string;
  };
  display: {
    panel_type: string;
    size_inches: number;
    resolution: string;
    ppi: number;
    refresh_rate_hz: number;
    peak_brightness_nits: number;
    protection: string;
    features: string;
  };
  system: {
    model: string;
    chipset: string;
    chipset_code: string;
    process_nm: string;
    cpu_cores_and_clocks: string;
    cpu_isa: string;
    gpu: string;
    os_clean: string;
    antutu_score: number;
  };
  memory: {
    variants: string[];
    ram_options: string[];
    storage_options: string[];
    storage_type: string;
    ram_type: string;
    card_slot: string;
  };
  cameras: {
    rear: CameraLensDto[];
    rear_features: string;
    front: CameraLensDto[];
    front_features: string;
  };
  video: {
    rear_resolutions: string;
    front_resolutions: string;
    features: string;
  };
  audio_and_network: {
    speakers: string;
    codecs: string;
    headphone_jack: boolean;
    bands_5g: string;
    bands_4g: string;
    bands_3g: string;
    bands_2g: string;
    wifi: string;
    bluetooth: string;
    gps: string;
    nfc: boolean;
    infrared: boolean;
  };
  battery: {
    capacity_mah: number;
    battery_type: string;
    wired_charging: string;
    wireless_charging: string;
    reverse_charging: string;
    usb_port: string;
    adapter_power_w: number;
  };
  extras: {
    sensors: string;
    fingerprint: string;
    special_features: string[];
    box_contents: string;
    box_contents_items: string[];
  };
}

/**
 * Exact 58-field alignment with com.techcorex.app.data.remote.DeviceDto (RemoteDtos.kt),
 * plus `deviceType` and detailed hardware breakdown `specs` (populated on /devices/:slug).
 * Gson in Android safely ignores extra unknown fields.
 */
export interface DeviceDto {
  slug: string;
  brand_slug: string;
  brand_name: string;
  model_name: string;
  deviceType: DeviceTypeKey;
  release_year: number;
  announced_date: string;
  released_date?: string;
  release_timestamp_ms?: number;
  displaySize?: string;
  battery?: string;
  releaseDate?: string;
  boxContents?: string[];
  status: DeviceStatusKey;
  is_latest: boolean;
  image_url: string | null;
  imageUrl?: string | null;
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
  specs?: DetailedSpecsDto;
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
  deviceType: DeviceTypeKey;
  accentHex: string;
  cameraStyle: number;
  fromHomepageLatest?: boolean;
}
