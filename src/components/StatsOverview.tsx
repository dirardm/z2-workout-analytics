import React from 'react';
import { Grid, Paper, Typography, Box, Tooltip } from '@mui/material';
import {
  TrendingUp,
  DirectionsRun,
  Favorite,
  Speed,
  LocalFireDepartment,
  Timer,
  ShowChart,
  Equalizer
} from '@mui/icons-material';
import { WorkoutSummary } from '@/types';
import { calculatePerformanceMetrics } from '../utils/csvParser';

interface StatsOverviewProps {
  workouts: WorkoutSummary[];
}

const StatCard: React.FC<{ 
  title: string; 
  value: string | number; 
  icon: React.ReactNode; 
  color?: string;
  tooltip?: string;
}> = ({ title, value, icon, color = 'primary.main', tooltip }) => (
  <Tooltip title={tooltip || ''} arrow>
    <Paper sx={{ p: 2, height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Box sx={{ color, mr: 1 }}>{icon}</Box>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          {title}
        </Typography>
      </Box>
      <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color }}>
        {value}
      </Typography>
    </Paper>
  </Tooltip>
);

const StatsOverview: React.FC<StatsOverviewProps> = ({ workouts }) => {
  if (workouts.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" color="text.secondary" align="center">
          No workout data available for the selected period
        </Typography>
      </Paper>
    );
  }

  const metrics = calculatePerformanceMetrics(workouts);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Total Workouts"
          value={metrics.totalWorkouts}
          icon={<DirectionsRun />}
          color="#3f51b5"
          tooltip="Total number of workouts in the selected period"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Total Distance (km)"
          value={metrics.totalDistance.toFixed(1)}
          icon={<TrendingUp />}
          color="#4caf50"
          tooltip="Total distance covered in kilometers"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Total Calories"
          value={metrics.totalCalories}
          icon={<LocalFireDepartment />}
          color="#f44336"
          tooltip="Total calories burned during workouts"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Avg HR (bpm)"
          value={metrics.avgHR.toFixed(1)}
          icon={<Favorite />}
          color="#e91e63"
          tooltip="Average heart rate across all workouts"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Avg Cadence"
          value={metrics.avgCadence.toFixed(1)}
          icon={<Timer />}
          color="#9c27b0"
          tooltip="Average cadence across all workouts"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Avg Speed (km/h)"
          value={metrics.avgSpeed.toFixed(1)}
          icon={<Speed />}
          color="#ff9800"
          tooltip="Average speed across all workouts"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Zone 2 Efficiency"
          value={`${metrics.zone2Efficiency.toFixed(1)}%`}
          icon={<ShowChart />}
          color="#00bcd4"
          tooltip="Percentage of time spent in Zone 2 heart rate"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="HR/Cadence Ratio"
          value={metrics.hrCadenceRatio.toFixed(2)}
          icon={<Equalizer />}
          color="#795548"
          tooltip="Ratio of average heart rate to average cadence"
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <StatCard
          title="Avg Duration"
          value={`${Math.floor(metrics.avgDuration)}:${Math.round((metrics.avgDuration % 1) * 60).toString().padStart(2, '0')}`}
          icon={<Timer />}
          color="#607d8b"
          tooltip="Average duration of workouts (hours:minutes)"
        />
      </Grid>
      {metrics.bestWorkout && (
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Best Workout
            </Typography>
            <Typography variant="body2">
              {metrics.bestWorkout.Date}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {metrics.bestWorkout.Distance} km • {metrics.bestWorkout['Zone 2 %']} Zone 2
            </Typography>
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default StatsOverview;
