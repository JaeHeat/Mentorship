import { Card } from "@/components/ui/card";

export function SkeletonCard() {
  return (
    <Card className="p-6 animate-pulse">
      <div className="h-4 bg-muted rounded w-1/4 mb-4"></div>
      <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
      <div className="h-3 bg-muted rounded w-3/4"></div>
    </Card>
  );
}

export function SkeletonStat() {
  return (
    <Card className="p-6 animate-pulse">
      <div className="flex items-center justify-between mb-2">
        <div className="h-3 bg-muted rounded w-1/3"></div>
        <div className="h-6 w-6 bg-muted rounded"></div>
      </div>
      <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
      <div className="h-2 bg-muted rounded w-full"></div>
    </Card>
  );
}

export function SkeletonLesson() {
  return (
    <Card className="p-6 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 bg-muted rounded-full flex-shrink-0"></div>
        <div className="flex-1">
          <div className="h-5 bg-muted rounded w-3/4 mb-3"></div>
          <div className="h-3 bg-muted rounded w-full mb-2"></div>
          <div className="h-3 bg-muted rounded w-2/3"></div>
        </div>
      </div>
    </Card>
  );
}

export function SkeletonChart() {
  return (
    <Card className="p-6 animate-pulse">
      <div className="h-5 bg-muted rounded w-1/4 mb-6"></div>
      <div className="h-64 bg-muted rounded"></div>
    </Card>
  );
}
