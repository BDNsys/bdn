import {
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  MessageCircle,
  Music2,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";

export const PLATFORM_ICONS: Record<string, LucideIcon> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  twitter: Twitter,
  tiktok: Music2,
  youtube: Youtube,
  whatsapp: MessageCircle,
};

export const PLATFORM_COLORS: Record<string, string> = {
  facebook: "#1877f2",
  instagram: "#e1306c",
  linkedin: "#0a66c2",
  twitter: "#111827",
  tiktok: "#111827",
  youtube: "#ff0033",
  whatsapp: "#25d366",
};

export function platformIcon(platform: string): LucideIcon {
  return PLATFORM_ICONS[platform] ?? Globe;
}

export function platformColor(platform: string): string {
  return PLATFORM_COLORS[platform] ?? "#f7941d";
}
