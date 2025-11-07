import { DashboardHeader } from '../DashboardHeader';
import { ThemeProvider } from '../ThemeProvider';

export default function DashboardHeaderExample() {
  return (
    <ThemeProvider>
      <DashboardHeader onMenuClick={() => console.log('Menu clicked')} />
    </ThemeProvider>
  );
}
