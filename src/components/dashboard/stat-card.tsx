import { IconType } from "react-icons";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: IconType;
  color: "cyan" | "purple" | "green" | "red";
}

const colorClasses = {
  cyan: "text-cyan-400",
  purple: "text-purple-400",
  green: "text-green-400",
  red: "text-red-400",
};

export function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 flex items-center gap-5">
      <div className={`p-3 rounded-full bg-gray-900/50 ${colorClasses[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
