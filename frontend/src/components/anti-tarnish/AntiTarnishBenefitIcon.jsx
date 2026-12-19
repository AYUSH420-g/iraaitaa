import {
  Droplets,
  Feather,
  Gem,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const ICON_MAP = {
  Sparkles,
  Droplets,
  HeartHandshake,
  ShieldCheck,
  Gem,
  Feather,
};

export default function AntiTarnishBenefitIcon({
  name,
  className = "h-5 w-5 text-gold-text",
}) {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
