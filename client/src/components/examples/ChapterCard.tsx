import { ChapterCard } from '../ChapterCard';

export default function ChapterCardExample() {
  return (
    <div className="p-8 max-w-2xl space-y-4">
      <ChapterCard
        week={1}
        title="Introduction to Bitcoin & Blockchain"
        description="Learn the fundamentals of Bitcoin, blockchain technology, and how to set up your first wallet."
        status="completed"
        lessonCount={5}
        duration="45 min"
        onClick={() => console.log('Chapter clicked')}
      />
      <ChapterCard
        week={2}
        title="Market Fundamentals"
        description="Understand supply and demand, market cycles, and how to read cryptocurrency charts."
        status="available"
        lessonCount={6}
        duration="52 min"
        onClick={() => console.log('Chapter clicked')}
      />
      <ChapterCard
        week={3}
        title="Technical Analysis Basics"
        description="Master candlestick patterns, support and resistance levels, and trend line analysis."
        status="locked"
        lessonCount={7}
        duration="1h 5min"
        unlockDate="Jan 15"
      />
    </div>
  );
}
