import React from 'react';
import { Grid, Paper, Typography, Box, Tooltip, useTheme } from '@mui/material';
import {
  TrendingUp,
  DirectionsRun,
  Favorite,
  Speed,
  LocalFireDepartment,
  Timer,
  ShowChart,
  Equalizer,
  EmojiEvents
} from '@mui/icons-material';
import type { WorkoutSummary } from '@/types';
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
}> = ({ title, value, icon, color = 'primary.main', tooltip }) => {
  const theme = useTheme();
  
  return (
    <Tooltip title={tooltip || ''} arrow>
      <Paper 
        sx={{ 
          p: 2, 
          height: '140px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: `linear-gradient(135deg, ${color}15, ${theme.palette.background.paper})`,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: `0 8px 25px ${color}30, ${theme.shadows[4]}`,
            border: `1px solid ${color}50`,
            background: `linear-gradient(135deg, ${color}20, ${theme.palette.background.paper})`,
          },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: `linear-gradient(90deg, ${color}, ${color}80)`,
            borderRadius: '3px 3px 0 0',
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Box 
            sx={{ 
              color, 
              mr: 1.5,
              background: `${color}15`,
              borderRadius: 3,
              p: 1,
              transition: 'all 0.3s ease',
              '.MuiPaper-root:hover &': {
                background: `${color}25`,
                transform: 'scale(1.1)',
              }
            }}
          >
            {icon}
          </Box>
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600,
              fontSize: '0.9rem',
              lineHeight: 1.2,
              background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${color})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              flex: 1,
            }}
          >
            {title}
          </Typography>
        </Box>
        <Typography 
          variant="h4" 
          component="div" 
          sx={{ 
            fontWeight: 700,
            color,
            textShadow: `0 2px 4px ${color}20`,
            transition: 'all 0.3s ease',
            fontSize: '1.75rem',
            lineHeight: 1.2,
            textAlign: 'left',
            '.MuiPaper-root:hover &': {
              transform: 'scale(1.05)',
            }
          }}
        >
          {value}
        </Typography>
      </Paper>
    </Tooltip>
  );
};

const StatsOverview: React.FC<StatsOverviewProps> = ({ workouts }) => {
  const theme = useTheme();

  if (workouts.length === 0) {
    return (
      <Paper 
        sx={{ 
          p: 4,
          textAlign: 'center',
          background: `linear-gradient(135deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}10)`,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: theme.shadows[4],
            border: `1px solid ${theme.palette.primary.main}30`,
            transform: 'translateY(-2px)',
          }
        }}
      >
        <Typography 
          variant="h6" 
          color="text.secondary" 
          sx={{ 
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1
          }}
        >
          📊 No workout data available for the selected period
        </Typography>
      </Paper>
    );
  }

  const metrics = calculatePerformanceMetrics(workouts);

  return (
    <Grid container spacing={3}>
      {/* All Grid items use identical breakpoints */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Total Workouts"
          value={metrics.totalWorkouts}
          icon={<DirectionsRun />}
          color="#cba6f7"
          tooltip="Total number of workouts in the selected period"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Total Distance"
          value={`${metrics.totalDistance.toFixed(1)} km`}
          icon={<TrendingUp />}
          color="#89dceb"
          tooltip="Total distance covered in kilometres"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Total Calories"
          value={metrics.totalCalories}
          icon={<LocalFireDepartment />}
          color="#fab387"
          tooltip="Total calories burned during workouts"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Avg Heart Rate"
          value={`${metrics.avgHR.toFixed(0)} bpm`}
          icon={<Favorite />}
          color="#f38ba8"
          tooltip="Average heart rate across all workouts"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Avg Cadence"
          value={`${metrics.avgCadence.toFixed(0)} spm`}
          icon={<Timer />}
          color="#89b4fa"
          tooltip="Average cadence across all workouts"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Avg Speed"
          value={`${metrics.avgSpeed.toFixed(1)} km/h`}
          icon={<Speed />}
          color="#a6e3a1"
          tooltip="Average speed across all workouts"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Zone 2 Efficiency"
          value={`${metrics.zone2Efficiency.toFixed(1)}%`}
          icon={<ShowChart />}
          color="#94e2d5"
          tooltip="Percentage of time spent in Zone 2 heart rate"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="HR / Cadence Ratio"
          value={metrics.hrCadenceRatio.toFixed(2)}
          icon={<Equalizer />}
          color="#b4befe"
          tooltip="Ratio of average heart rate to average cadence"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <StatCard
          title="Avg Duration"
          value={`${Math.floor(metrics.avgDuration)}:${Math.round((metrics.avgDuration % 1) * 60).toString().padStart(2, '0')}`}
          icon={<Timer />}
          color="#74c7ec"
          tooltip="Average duration of workouts (hours:minutes)"
        />
      </Grid>
      {metrics.bestWorkout && (
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <Tooltip title="Your best performing workout based on distance and zone efficiency" arrow>
            <Paper 
              sx={{ 
                p: 2, 
                height: '140px',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: `linear-gradient(135deg, ${theme.palette.warning.main}15, ${theme.palette.background.paper})`,
                borderRadius: 3,
                border: `1px solid ${theme.palette.warning.main}30`,
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 8px 25px ${theme.palette.warning.main}30, ${theme.shadows[4]}`,
                  border: `1px solid ${theme.palette.warning.main}50`,
                  background: `linear-gradient(135deg, ${theme.palette.warning.main}20, ${theme.palette.background.paper})`,
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: `linear-gradient(90deg, ${theme.palette.warning.main}, ${theme.palette.warning.light})`,
                  borderRadius: '3px 3px 0 0',
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Box 
                  sx={{ 
                    color: 'warning.main', 
                    mr: 1.5,
                    background: `${theme.palette.warning.main}15`,
                    borderRadius: 3,
                    p: 1,
                    transition: 'all 0.3s ease',
                    '.MuiPaper-root:hover &': {
                      background: `${theme.palette.warning.main}25`,
                      transform: 'scale(1.1)',
                    }
                  }}
                >
                  <EmojiEvents />
                </Box>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    lineHeight: 1.2,
                    background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${theme.palette.warning.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    flex: 1,
                  }}
                >
                  Best Workout
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {metrics.bestWorkout.Date}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  {metrics.bestWorkout.Distance} km • {metrics.bestWorkout['Zone 2 %']} Zone 2
                </Typography>
              </Box>
            </Paper>
          </Tooltip>
        </Grid>
      )}
    </Grid>
  );
};

export default StatsOverview;
