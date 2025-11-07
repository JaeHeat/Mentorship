import { ProgressCircle } from '../ProgressCircle';

export default function ProgressCircleExample() {
  return (
    <div className="p-8 flex gap-8 flex-wrap">
      <ProgressCircle percentage={67} label="Course Progress" />
      <ProgressCircle percentage={85} size={100} label="Quizzes Passed" />
      <ProgressCircle percentage={42} size={140} label="Assignments Done" />
    </div>
  );
}
