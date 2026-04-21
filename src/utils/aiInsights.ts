import type { WorkoutSummary, HRZones, Insight } from '../types';

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const parseDate = (s: string): number => {
  const [d, m, y] = s.split('/').map(Number);
  return new Date(y, m - 1, d).getTime();
};

export const generateAdvancedInsights = (workouts: WorkoutSummary[], zones: HRZones): Insight[] => {
  const insights: Insight[] = [];
  if (workouts.length === 0) return insights;

  const sorted = [...workouts].sort((a, b) => parseDate(a.Date) - parseDate(b.Date));

  // HR drift trend: first vs last workout
  if (sorted.length > 1) {
    const firstHR = sorted[0]['Avg HR'];
    const lastHR = sorted[sorted.length - 1]['Avg HR'];
    const diff = round2(firstHR - lastHR);
    if (Math.abs(diff) >= 3) {
      insights.push({
        title: diff > 0 ? 'Cardiovascular Improvement' : 'Rising Heart Rate Trend',
        description: diff > 0
          ? `Avg HR dropped ${diff} bpm from first to latest session — improving aerobic fitness.`
          : `Avg HR rose ${Math.abs(diff)} bpm from first to latest session. Monitor fatigue.`,
        type: diff > 0 ? 'positive' : 'negative',
        value: Math.abs(diff),
        unit: 'bpm',
      });
    }
  }

  // Zone 2 discipline using configurable boundaries
  const z2Label = `${zones.z2.min}–${zones.z2.max} bpm`;
  const avgZ2 = round2(
    workouts.reduce((sum, w) => {
      return sum + (parseFloat(String(w['Zone 2 %'] || '').replace('%', '')) || 0);
    }, 0) / workouts.length
  );

  if (avgZ2 > 75) {
    insights.push({
      title: 'Strong Zone 2 Discipline',
      description: `${avgZ2}% avg time in Zone 2 (${z2Label}). Excellent aerobic base stimulus.`,
      type: 'positive',
      value: avgZ2,
      unit: '%',
    });
  } else if (avgZ2 < 55 && avgZ2 > 0) {
    insights.push({
      title: 'Increase Zone 2 Time',
      description: `Only ${avgZ2}% avg in Zone 2 (${z2Label}). Ease the pace to maximise aerobic development.`,
      type: 'negative',
      value: avgZ2,
      unit: '%',
    });
  }

  // HR control: max vs avg HR in most recent session
  const latest = sorted[sorted.length - 1];
  const drift = latest['Max HR'] - latest['Avg HR'];
  if (drift > 0) {
    const controlled = drift < 25;
    insights.push({
      title: controlled ? 'Good HR Control' : 'High HR Drift',
      description: controlled
        ? `Latest session: max HR was ${drift} bpm above average — well-controlled effort.`
        : `Latest session: max HR was ${drift} bpm above average. Try pacing more conservatively.`,
      type: controlled ? 'positive' : 'neutral',
      value: drift,
      unit: 'bpm',
    });
  }

  return insights.slice(0, 3);
};
