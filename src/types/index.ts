export interface TimeSeriesData {
//  time: number;
 // [date: string]: number;
  time?: number;
  date?: string;       // row first column date (if present)
  dateObj?: Date;      // parsed Date object (if present)
}

export interface WorkoutSummary {
  Date: string;
  Time: string;
  Duration: string;
  Distance: number;
  'Avg speed': number;
  'Max speed': number;
  Calories: number;
  Steps: number;
  'Avg HR': number;
  'Max HR': number;
  'Avg cadence': number;
  'Max cadence': number;
  'Perceived Effort': number;
  'Zone 1 %': string;
  'Zone 2 %': string;
  'Zone 3 %': string;
  'Zone 4 %': string;
  'Zone 5 %': string;
  'Workout Type': string;
  Source?: string;
}

export interface ProcessedWorkoutData {
  summaries: WorkoutSummary[];
  hrData: {
    '75min': TimeSeriesData[];
    '120min': TimeSeriesData[];
  };
  cadenceData: {
    '75min': TimeSeriesData[];
    '120min': TimeSeriesData[];
  };
}

export interface ChartData {
  labels: number[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    fill?: boolean;
    tension?: number;
  }[];
}

export interface PerformanceMetrics {
  totalWorkouts: number;
  totalDistance: number;
  totalCalories: number;
  avgHR: number;
  avgCadence: number;
  avgSpeed: number;
  avgDuration: number;
  zone2Efficiency: number;
  hrCadenceRatio: number;
  bestWorkout: WorkoutSummary | null;
  trends: {
    date: string;
    avgHR: number;
    avgCadence: number;
    avgSpeed: number;
  }[];
  correlations: {
    hrVsCadence: number;
    durationVsCalories: number;
    speedVsDistance: number;
  };
}

export interface Insight {
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'neutral';
  value: number;
  unit: string;
}

export interface HRZone {
  min: number;
  max: number;
}

export interface HRZones {
  z1: HRZone;
  z2: HRZone;
  z3: HRZone;
  z4: HRZone;
  z5: HRZone;
}

export const DEFAULT_HR_ZONES: HRZones = {
  z1: { min: 90,  max: 119 },
  z2: { min: 120, max: 139 },
  z3: { min: 140, max: 159 },
  z4: { min: 160, max: 179 },
  z5: { min: 180, max: 220 },
};

export type WorkoutTypeFilter = 'all' | '75min' | '120min';
