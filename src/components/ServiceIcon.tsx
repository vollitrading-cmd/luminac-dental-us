import {
  Stethoscope,
  Sparkles,
  Sun,
  ShieldCheck,
  Gem,
  Crown,
  HeartPulse,
  SlidersHorizontal,
  Smile,
  Layers,
  Shield,
  Activity,
  CheckCircle2,
  Droplets,
  Baby,
  AlertCircle,
  Award,
  Sparkle,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Stethoscope,
  Sparkles,
  Sun,
  ShieldCheck,
  Gem,
  Crown,
  HeartPulse,
  SlidersHorizontal,
  Smile,
  Layers,
  Shield,
  Activity,
  CheckCircle2,
  Droplets,
  Baby,
  AlertCircle,
  Award,
  Sparkle,
};

export default function ServiceIcon({
  name,
  className = "w-6 h-6",
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] || Sparkles;
  return <Icon className={className} />;
}
