import {
  ArrowUpDown,
  BatteryCharging,
  Bike,
  Cctv,
  CookingPot,
  Dumbbell,
  Droplets,
  Gamepad2,
  Lamp,
  Laptop,
  Refrigerator,
  Shirt,
  ShowerHead,
  Snowflake,
  Sparkles,
  Star,
  Tv,
  UtensilsCrossed,
  WashingMachine,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import { WHATSAPP_ICON_PATH, type AmenityIcon } from '../data/nestlife';

const AMENITY_ICONS: Record<AmenityIcon, { Icon: LucideIcon; color: string }> = {
  ac: { Icon: Snowflake, color: '#32ade6' },
  washroom: { Icon: ShowerHead, color: '#30b0c7' },
  desk: { Icon: Lamp, color: '#ff9f0a' },
  wardrobe: { Icon: Shirt, color: '#8e8e93' },
  meals: { Icon: UtensilsCrossed, color: '#ff6b2c' },
  wifi: { Icon: Wifi, color: '#007aff' },
  housekeeping: { Icon: Sparkles, color: '#af52de' },
  laundry: { Icon: WashingMachine, color: '#5856d6' },
  power: { Icon: BatteryCharging, color: '#34c759' },
  cctv: { Icon: Cctv, color: '#ff3b30' },
  lift: { Icon: ArrowUpDown, color: '#636366' },
  kitchen: { Icon: CookingPot, color: '#ff2d55' },
  parking: { Icon: Bike, color: '#00a19c' },
  game: { Icon: Gamepad2, color: '#e83e8c' },
  worktable: { Icon: Laptop, color: '#6e5bd6' },
  tv: { Icon: Tv, color: '#0a84ff' },
  water: { Icon: Droplets, color: '#32ade6' },
  fridge: { Icon: Refrigerator, color: '#64d2ff' },
  gym: { Icon: Dumbbell, color: '#ff453a' },
  other: { Icon: Star, color: '#ff9f0a' },
};

/** Coloured rounded-square glyph, like System Settings. */
export function AmenityTile({ icon, size = 28 }: { icon: AmenityIcon; size?: number }) {
  const { Icon, color } = AMENITY_ICONS[icon];
  return (
    <span
      className="inline-flex items-center justify-center rounded-[7px] text-white shrink-0 shadow-[inset_0_0.5px_0_rgba(255,255,255,0.3)]"
      style={{ width: size, height: size, backgroundColor: color }}
      aria-hidden="true"
    >
      <Icon style={{ width: size * 0.6, height: size * 0.6 }} strokeWidth={2.2} />
    </span>
  );
}

/** Generic coloured glyph tile for any lucide icon. */
export function GlyphTile({ Icon, color, size = 28 }: { Icon: LucideIcon; color: string; size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-[7px] text-white shrink-0 shadow-[inset_0_0.5px_0_rgba(255,255,255,0.3)]"
      style={{ width: size, height: size, backgroundColor: color }}
      aria-hidden="true"
    >
      <Icon style={{ width: size * 0.6, height: size * 0.6 }} strokeWidth={2.2} />
    </span>
  );
}

export function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={WHATSAPP_ICON_PATH} />
    </svg>
  );
}

/** Beds-per-room label, e.g. "1 bed" / "2 beds". */
export function bedsLabel(beds: number): string {
  return `${beds} ${beds === 1 ? 'bed' : 'beds'} per room`;
}
