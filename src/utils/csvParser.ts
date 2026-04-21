// top of file
import { parse, format } from 'date-fns';
import type { TimeSeriesData, WorkoutSummary } from '../types';


export const parseTimeSeriesCSV = (csvText: string): TimeSeriesData[] => {
  const lines = csvText.split('\n').filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  // raw headers from CSV (e.g. ["time", "26/05/2025", "27/05/2025", ...])
  const rawHeaders = lines[0].split(',').map(h => h.trim());

  // normalized header keys: keep index 0 as-is (usually "time"), normalize date-like headers
  const headerKeys = rawHeaders.map((h, idx) => {
    if (idx === 0) return rawHeaders[0]; // preserve first column label
    const cleaned = h.replace(/-/g, '/').trim();
    // accept single- or double-digit day/month: d/M/yyyy
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(cleaned)) {
      const parsed = parse(cleaned, 'd/M/yyyy', new Date());
      if (!isNaN(parsed.getTime())) {
        return format(parsed, 'dd/MM/yyyy'); // canonical key
      }
    }
    return h; // fallback: keep original header
  });

  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const result: any = {};

    // first column may be a time index or a date value per-row
    const firstVal = values[0] ?? '';
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(firstVal.replace(/-/g,'/'))) {
      const parsed = parse(firstVal.replace(/-/g,'/'), 'd/M/yyyy', new Date());
      if (!isNaN(parsed.getTime())) {
        result.date = format(parsed, 'dd/MM/yyyy'); // row-level date
        result.dateObj = parsed;
      } else {
        result.time = parseInt(firstVal, 10) || 0;
      }
    } else {
      result.time = parseInt(firstVal, 10) || 0;
    }

    // other columns: use normalized headerKeys
    for (let i = 1; i < headerKeys.length && i < values.length; i++) {
      const key = headerKeys[i];
      if (values[i] && values[i] !== '') {
        result[key] = parseFloat(values[i]) || 0;
      }
    }

    return result as TimeSeriesData;
  });
};

export const parseSummaryCSV = (csvText: string): WorkoutSummary[] => {
  const lines = csvText.split('\n').filter(line => line.trim() !== '');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(header => header.trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(value => value.trim());
    const result: any = {};
    
    headers.forEach((header, index) => {
      if (index >= values.length) {
        result[header] = '';
        return;
      }
      
      const value = values[index] || '';
      
      // Handle numeric fields
      if (['Distance', 'Avg speed', 'Max speed', 'Calories', 'Steps', 
           'Avg HR', 'Max HR', 'Avg cadence', 'Max cadence', 'Perceived Effort'].includes(header)) {
        result[header] = value ? parseFloat(value) || 0 : 0;
      } 
      // Handle all other fields as strings
      else {
        result[header] = value;
      }
    });
    
    return result as WorkoutSummary;
  }).filter(workout => workout.Date); // Filter out empty rows
};

// helper for rounding numbers
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

// ========================
// Performance Metrics
// ========================
export const calculatePerformanceMetrics = (workouts: WorkoutSummary[]): any => {
  if (workouts.length === 0) return {};
  
  // Basic metrics
  const totalWorkouts = workouts.length;
  const totalDistance = round2(workouts.reduce((sum, workout) => sum + (workout.Distance || 0), 0));
  const totalCalories = round2(workouts.reduce((sum, workout) => sum + (workout.Calories || 0), 0));
  const avgHR = round2(workouts.reduce((sum, workout) => sum + (workout['Avg HR'] || 0), 0) / totalWorkouts);
  const avgCadence = round2(workouts.reduce((sum, workout) => sum + (workout['Avg cadence'] || 0), 0) / totalWorkouts);
  const avgSpeed = round2(workouts.reduce((sum, workout) => sum + (workout['Avg speed'] || 0), 0) / totalWorkouts);
  
  // Calculate duration in minutes
  const totalDuration = workouts.reduce((sum, workout) => {
    const durationParts = workout.Duration.split(':');
    if (durationParts.length === 2) {
      return sum + parseInt(durationParts[0]) + (parseInt(durationParts[1]) / 60);
    } else if (durationParts.length === 3) {
      return sum + (parseInt(durationParts[0]) * 60) + parseInt(durationParts[1]) + (parseInt(durationParts[2]) / 60);
    }
    return sum;
  }, 0);
  
  const avgDuration = round2(totalDuration / totalWorkouts);
  
  // Zone 2 efficiency
  const zone2Efficiency = round2(
    workouts.reduce((sum, workout) => {
      const zone2Percent = parseFloat(String(workout['Zone 2 %'] || '').replace('%', '')) || 0;
      return sum + zone2Percent;
    }, 0) / totalWorkouts
  );
  
  // HR to Cadence ratio
  const hrCadenceRatio = round2(avgHR / avgCadence);
  
  // Best workout (based on zone 2 efficiency and distance)
  const bestWorkout = workouts.reduce((best, current) => {
    const currentZone2 = parseFloat(String(current['Zone 2 %'] || '').replace('%', '')) || 0;
    const bestZone2 = parseFloat(String(best['Zone 2 %'] || '').replace('%', '')) || 0;
    
    if (currentZone2 > bestZone2 && current.Distance > best.Distance) {
      return current;
    }
    return best;
  }, workouts[0]);
  
  // Trends over time (simplified)
  const trends = workouts.map(workout => ({
    date: workout.Date,
    avgHR: round2(workout['Avg HR']),
    avgCadence: round2(workout['Avg cadence']),
    avgSpeed: round2(workout['Avg speed'])
  }));
  
  // Correlations
  const hrCadenceData = workouts.map(w => ({ x: w['Avg cadence'], y: w['Avg HR'] }));
  const durationCaloriesData = workouts.map(w => ({ 
    x: w.Duration.split(':').reduce((min, part, i) => i === 0 ? min + parseInt(part) * 60 : min + parseInt(part), 0) / 60, 
    y: w.Calories 
  }));
  const speedDistanceData = workouts.map(w => ({ x: w['Avg speed'], y: w.Distance }));
  
  const calculateCorrelation = (data: {x: number, y: number}[]) => {
    if (data.length < 2) return 0;
    
    const n = data.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
    
    data.forEach(point => {
      sumX += point.x;
      sumY += point.y;
      sumXY += point.x * point.y;
      sumX2 += point.x * point.x;
      sumY2 += point.y * point.y;
    });
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator !== 0 ? round2(numerator / denominator) : 0;
  };
  
  const correlations = {
    hrVsCadence: calculateCorrelation(hrCadenceData),
    durationVsCalories: calculateCorrelation(durationCaloriesData),
    speedVsDistance: calculateCorrelation(speedDistanceData)
  };
  
  return {
    totalWorkouts,
    totalDistance,
    totalCalories,
    avgHR,
    avgCadence,
    avgSpeed,
    avgDuration,
    zone2Efficiency,
    hrCadenceRatio,
    bestWorkout,
    trends,
    correlations
  };
};

// ========================
// Insights
// ========================
export const generateInsights = (workouts: WorkoutSummary[], metrics: any): any[] => {
  const insights: any[] = [];
  
  if (workouts.length < 2) return insights;
  
  const recentWorkouts = workouts.slice(-5);
  const olderWorkouts = workouts.slice(0, -5);
  
  if (recentWorkouts.length >= 2 && olderWorkouts.length >= 2) {
    const recentAvgHR = recentWorkouts.reduce((sum, w) => sum + w['Avg HR'], 0) / recentWorkouts.length;
    const olderAvgHR = olderWorkouts.reduce((sum, w) => sum + w['Avg HR'], 0) / olderWorkouts.length;
    const recentAvgCadence = recentWorkouts.reduce((sum, w) => sum + w['Avg cadence'], 0) / recentWorkouts.length;
    const olderAvgCadence = olderWorkouts.reduce((sum, w) => sum + w['Avg cadence'], 0) / olderWorkouts.length;
    const recentAvgSpeed = recentWorkouts.reduce((sum, w) => sum + w['Avg speed'], 0) / recentWorkouts.length;
    const olderAvgSpeed = olderWorkouts.reduce((sum, w) => sum + w['Avg speed'], 0) / olderWorkouts.length;
    
    const hrChange = round2(((recentAvgHR - olderAvgHR) / olderAvgHR) * 100);
    if (Math.abs(hrChange) > 5) {
      insights.push({
        title: hrChange < 0 ? "Heart Rate Improvement" : "Increased Heart Rate",
        description: hrChange < 0 
          ? "Your average heart rate has decreased, indicating improved cardiovascular fitness."
          : "Your average heart rate has increased. Consider monitoring fatigue levels.",
        type: hrChange < 0 ? "positive" : "negative",
        value: Math.abs(hrChange),
        unit: "%"
      });
    }
    
    const cadenceChange = round2(((recentAvgCadence - olderAvgCadence) / olderAvgCadence) * 100);
    if (Math.abs(cadenceChange) > 3) {
      insights.push({
        title: cadenceChange > 0 ? "Cadence Improvement" : "Cadence Decrease",
        description: cadenceChange > 0 
          ? "Your average cadence has increased, which may improve running efficiency."
          : "Your average cadence has decreased. Focus on maintaining turnover.",
        type: cadenceChange > 0 ? "positive" : "negative",
        value: Math.abs(cadenceChange),
        unit: "%"
      });
    }
    
    const speedChange = round2(((recentAvgSpeed - olderAvgSpeed) / olderAvgSpeed) * 100);
    if (Math.abs(speedChange) > 5) {
      insights.push({
        title: speedChange > 0 ? "Speed Improvement" : "Speed Decrease",
        description: speedChange > 0 
          ? "Your average speed has increased while maintaining Zone 2 intensity."
          : "Your average speed has decreased. This could be due to fatigue or external factors.",
        type: speedChange > 0 ? "positive" : "negative",
        value: Math.abs(speedChange),
        unit: "%"
      });
    }
  }
  
  if (metrics.zone2Efficiency > 85) {
    insights.push({
      title: "Excellent Zone 2 Efficiency",
      description: "You're spending most of your workout time in the optimal Zone 2 heart rate range.",
      type: "positive",
      value: metrics.zone2Efficiency,
      unit: "%"
    });
  } else if (metrics.zone2Efficiency < 70) {
    insights.push({
      title: "Zone 2 Efficiency Could Improve",
      description: "Try to spend more time in Zone 2 heart rate range for optimal aerobic development.",
      type: "negative",
      value: metrics.zone2Efficiency,
      unit: "%"
    });
  }
  
  const consistency = round2(workouts.length / 7); // workouts per week
  if (consistency >= 4) {
    insights.push({
      title: "Excellent Consistency",
      description: "You're maintaining a great workout frequency. Keep it up!",
      type: "positive",
      value: consistency,
      unit: "workouts/week"
    });
  } else if (consistency < 2) {
    insights.push({
      title: "Increase Training Frequency",
      description: "Consider adding more workouts per week for better results.",
      type: "negative",
      value: consistency,
      unit: "workouts/week"
    });
  }
  
  return insights.slice(0, 5);
};

