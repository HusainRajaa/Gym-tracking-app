import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string; // e.g. "from-cyan-500 to-blue-500"
}

export function StatsCard({ title, value, subtitle, icon: Icon, gradient }: StatsCardProps) {
  return (
    <div className="glass-panel p-5 rounded-2xl relative overflow-hidden glass-card-hover border border-border">
      {/* Background glow circle */}
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-xl pointer-events-none`} />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit tracking-tight">{value}</h3>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-1 font-medium">{subtitle}</p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} p-0.5 shadow-md flex items-center justify-center shrink-0`}>
          <div className="w-full h-full bg-card/90 rounded-[10px] flex items-center justify-center">
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
