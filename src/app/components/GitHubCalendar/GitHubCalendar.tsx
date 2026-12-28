'use client';

import { GitHubCalendar } from 'react-github-calendar';
import { useTheme } from '@/app/context/ThemeContext';

// Solid steps rather than alpha, so the ramp reads the same on both surfaces.
// On paper the busiest day is the darkest; on the dark card, the brightest.
const theme = {
  light: ['#e6e6df', '#fde08a', '#fbbf24', '#b97f07', '#5f4500'],
  dark: ['#26262f', '#5a4313', '#957018', '#cb971d', '#fbbf24'],
};

export default function GitHubCalendarGrid({ username }: { username: string }) {
  const { mode } = useTheme();

  return (
    <GitHubCalendar
      username={username}
      theme={theme}
      colorScheme={mode}
      fontSize={13}
      blockSize={16}
      blockMargin={4}
      blockRadius={0}
      showWeekdayLabels
    />
  );
}
