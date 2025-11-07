import { Card } from "@/components/ui/card";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const progressData = [
  { week: 'W1', progress: 8, quizScore: 75 },
  { week: 'W2', progress: 17, quizScore: 82 },
  { week: 'W3', progress: 25, quizScore: 78 },
  { week: 'W4', progress: 33, quizScore: 88 },
  { week: 'W5', progress: 42, quizScore: 85 },
  { week: 'W6', progress: 50, quizScore: 90 },
  { week: 'W7', progress: 58, quizScore: 83 },
  { week: 'W8', progress: 67, quizScore: 87 },
];

export function ProgressChart() {
  return (
    <Card className="p-6">
      <h3 className="font-semibold text-lg mb-6">Learning Progress</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={progressData}>
          <defs>
            <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(28, 100%, 52%)" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(28, 100%, 52%)" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 18%)" />
          <XAxis 
            dataKey="week" 
            stroke="hsl(0 0% 58%)"
            style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}
          />
          <YAxis 
            stroke="hsl(0 0% 58%)"
            style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(0 0% 12%)',
              border: '1px solid hsl(0 0% 18%)',
              borderRadius: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px'
            }}
            labelStyle={{ color: 'hsl(0 0% 92%)' }}
          />
          <Area 
            type="monotone" 
            dataKey="progress" 
            stroke="hsl(28, 100%, 52%)" 
            strokeWidth={2}
            fill="url(#progressGradient)" 
            name="Course Progress (%)"
          />
          <Area 
            type="monotone" 
            dataKey="quizScore" 
            stroke="hsl(217, 91%, 60%)" 
            strokeWidth={2}
            fill="url(#scoreGradient)" 
            name="Quiz Score (%)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}
