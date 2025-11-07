import { StatsCard } from '../StatsCard';
import { TrendingUp } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="p-8 max-w-sm">
      <StatsCard
        title="Course Progress"
        value="67%"
        icon={TrendingUp}
        description="8 of 12 chapters completed"
        trend={{ value: "12% this week", positive: true }}
      />
    </div>
  );
}
