import React, { useMemo, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Modal,
  IconButton,
  AppBar,
  Toolbar,
  useTheme,
  Tooltip
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { WorkoutSummary } from '@/types';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend
);

interface TrainingLoadProps {
  workouts: WorkoutSummary[];
}

// EXACT same modal style as PerformanceTrends
const modalStyle = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95vw',
  height: '90vh',
  bgcolor: 'background.paper',
  borderRadius: 3,
  boxShadow: 24,
  p: 0,
  overflow: 'hidden',
  border: '1px solid',
  borderColor: 'divider'
};

// Chart colors with theme integration
const chartColors: Record<string, { main: string; light: string }> = {
  calories: {
    main: 'rgb(239, 83, 80)',
    light: 'rgba(239, 83, 80, 0.3)'
  },
  distance: {
    main: 'rgb(66, 133, 244)',
    light: 'rgba(66, 133, 244, 0.3)'
  },
  workouts: {
    main: 'rgb(102, 187, 106)',
    light: 'rgba(102, 187, 106, 0.3)'
  },
};

// Enhanced fullscreen modal component - FIXED: useTheme moved inside component
const FullscreenChartModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  chartType: 'calories' | 'distance' | 'workouts';
  chartData: any;
}> = ({
  open,
  onClose,
  title,
  chartType,
  chartData
}) => {
  const theme = useTheme(); // Moved inside the component

  const fullscreenChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'top' as const,
        labels: {
          font: {
            size: 16,
            weight: '600' as const
          }
        }
      },
      title: { 
        display: true, 
        text: title, 
        font: { 
          size: 18,
          weight: '700' as const
        } 
      }
    },
    scales: {
      x: { 
        beginAtZero: true,
        grid: {
   		display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
          font: {
            weight: '600' as const,
          }
        }
      },
      y: { 
        beginAtZero: true,
        grid: {
   		display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
          font: {
            weight: '600' as const,
          }
        }
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
    },
  };

  return (
    <Modal 
      open={open} 
      onClose={onClose}
      sx={{
        backdropFilter: 'blur(8px)',
      }}
    >
      <Box sx={modalStyle}>
<AppBar
  position="static"
  elevation={0}
  sx={{
    background: 'transparent',
    backdropFilter: 'blur(10px)',
  }}
>
  <Toolbar>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
      <Box
        sx={{
          background: `${chartColors[chartType].main}15`,
          borderRadius: 3,
          p: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
        }}
      >
        {chartType === 'calories' && <LocalFireDepartmentIcon sx={{ color: chartColors[chartType].main, fontSize: 24 }} />}
        {chartType === 'distance' && <DirectionsRunIcon sx={{ color: chartColors[chartType].main, fontSize: 24 }} />}
        {chartType === 'workouts' && <FitnessCenterIcon sx={{ color: chartColors[chartType].main, fontSize: 24 }} />}
      </Box>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          color: chartColors[chartType].main,
        }}
      >
        {title}
      </Typography>
    </Box>
    <Tooltip title="Close" arrow>
      <IconButton
        onClick={onClose}
        sx={{
          color: chartColors[chartType].main,
          transition: 'all 0.3s ease',
          '&:hover': {
            background: chartColors[chartType].main,
            color: 'white',
            transform: 'scale(1.1)',
          }
        }}
      >
        <CloseIcon />
      </IconButton>
    </Tooltip>
  </Toolbar>
</AppBar>

        <Box sx={{ 
          p: 4, 
          height: 'calc(100% - 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${chartColors[chartType].main}08, ${theme.palette.background.paper})`,
        }}>
          <Box sx={{ 
            height: '95%', 
            width: '98%', 
            position: 'relative',
            background: theme.palette.background.paper,
            borderRadius: 3,
            p: 4,
            boxShadow: `0 8px 32px ${chartColors[chartType].light}`,
            border: `1px solid ${theme.palette.divider}`,
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: `0 12px 48px ${chartColors[chartType].light}`,
              transform: 'translateY(-2px)',
            }
          }}>
            <Bar options={fullscreenChartOptions} data={chartData} />
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

const TrainingLoad: React.FC<TrainingLoadProps> = ({ workouts }) => {
  const [fullscreenChart, setFullscreenChart] = useState<string | null>(null);
  const theme = useTheme();

  const handleOpenFullscreen = (chartType: string) => setFullscreenChart(chartType);
  const handleCloseFullscreen = () => setFullscreenChart(null);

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

  // CONTENT UNCHANGED - same data preparation
  const getWeekNumber = (date: Date): number => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  const weeklyData = useMemo(() => {
    const weeks: {[key: string]: {calories: number, distance: number, workouts: number}} = {};
    workouts.forEach(workout => {
      try {
        const [day, month, year] = workout.Date.split('/');
        const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        const weekNumber = getWeekNumber(date);
        const weekKey = `${year}-W${weekNumber}`;

        if (!weeks[weekKey]) weeks[weekKey] = { calories: 0, distance: 0, workouts: 0 };

        weeks[weekKey].calories += workout.Calories;
        weeks[weekKey].distance += workout.Distance;
        weeks[weekKey].workouts += 1;
      } catch (error) {
        console.error('Error processing workout date:', workout.Date, error);
      }
    });
    return weeks;
  }, [workouts]);

  const weekLabels = Object.keys(weeklyData).sort();
  const weeklyCalories = weekLabels.map(week => weeklyData[week].calories);
  const weeklyDistance = weekLabels.map(week => weeklyData[week].distance);
  const weeklyWorkouts = weekLabels.map(week => weeklyData[week].workouts);

  // Enhanced chart options matching PerformanceTrends
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            weight: '600' as const,
          }
        }
      } 
    },
    interaction: { 
      mode: 'index' as const, 
      intersect: false 
    },
    scales: { 
      x: { 
        beginAtZero: true,
        grid: {
             display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
          font: {
            weight: '600' as const,
          }
        }
      }, 
      y: { 
        beginAtZero: true,
        grid: {
             display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
          font: {
            weight: '600' as const,
          }
        }
      } 
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
    },
  };

  // Chart datasets with enhanced styling
  const caloriesChartData = {
    labels: weekLabels,
    datasets: [
      {
        label: 'Calories per Week',
        data: weeklyCalories,
        backgroundColor: chartColors.calories.main,
        borderColor: chartColors.calories.main,
        borderWidth: 2,
        borderRadius: 3,
        borderSkipped: false,
      },
    ],
  };

  const distanceChartData = {
    labels: weekLabels,
    datasets: [
      {
        label: 'Distance per Week (km)',
        data: weeklyDistance,
        backgroundColor: chartColors.distance.main,
        borderColor: chartColors.distance.main,
        borderWidth: 2,
        borderRadius: 3,
        borderSkipped: false,
      },
    ],
  };

  const workoutsChartData = {
    labels: weekLabels,
    datasets: [
      {
        label: 'Workouts per Week',
        data: weeklyWorkouts,
        backgroundColor: chartColors.workouts.main,
        borderColor: chartColors.workouts.main,
        borderWidth: 2,
        borderRadius: 3,
        borderSkipped: false,
      },
    ],
  };

  // EXACT same ChartContainer component as PerformanceTrends
  const ChartContainer: React.FC<{ 
    children: React.ReactNode; 
    title: string; 
    icon: React.ReactNode;
    chartType: 'calories' | 'distance' | 'workouts';
  }> = ({ children, title, icon, chartType }) => (
    <Paper 
      sx={{ 
        p: 3, 
        height: '100%',
        background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[8],
          border: `1px solid ${theme.palette.primary.main}30`,
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          borderRadius: '3px 3px 0 0',
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box 
          sx={{ 
            color: 'primary.main', 
            mr: 1.5,
            background: `${theme.palette.primary.main}15`,
            borderRadius: 3,
            p: 1,
            transition: 'all 0.3s ease',
          }}
        >
          {icon}
        </Box>
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 600,
            background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${theme.palette.primary.main})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {title}
        </Typography>
      </Box>
      {children}
      <Tooltip title="Fullscreen view" arrow>
        <IconButton 
          onClick={() => handleOpenFullscreen(chartType)}
          sx={{ 
            position: 'absolute', 
            top: 16, 
            right: 16, 
            zIndex: 1,
            background: `${theme.palette.primary.main}15`,
            transition: 'all 0.3s ease',
            '&:hover': {
              background: theme.palette.primary.main,
              color: 'white',
              transform: 'scale(1.1)',
            }
          }}
          size="small"
        >
          <FullscreenIcon />
        </IconButton>
      </Tooltip>
    </Paper>
  );

  return (
    <Box>
      {/* EXACT same header as PerformanceTrends */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <TrendingUpIcon sx={{ color: 'primary.main', fontSize: 32 }} />
        <Box>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 700,
              background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${theme.palette.primary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Training Load Analysis
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Track your weekly training volume and consistency
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {[
          { 
            chartType: 'calories' as const, 
            title: 'Weekly Calories', 
            data: caloriesChartData, 
            icon: <LocalFireDepartmentIcon /> 
          },
          { 
            chartType: 'distance' as const, 
            title: 'Weekly Distance', 
            data: distanceChartData, 
            icon: <DirectionsRunIcon /> 
          },
          { 
            chartType: 'workouts' as const, 
            title: 'Weekly Workouts', 
            data: workoutsChartData, 
            icon: <FitnessCenterIcon /> 
          },
        ].map(({ chartType, title, data, icon }) => (
          <Grid item xs={12} lg={6} key={chartType}>
            <ChartContainer 
              title={title}
              icon={icon}
              chartType={chartType}
            >
              <Box sx={{ height: 350, width: '100%', position: 'relative', mt: 1 }}>
                <Bar options={chartOptions} data={data} />
              </Box>
            </ChartContainer>
          </Grid>
        ))}
      </Grid>

      {/* Fullscreen Modals */}
      <FullscreenChartModal
        open={fullscreenChart === 'calories'}
        onClose={handleCloseFullscreen}
        title="Weekly Calories - Full View"
        chartType="calories"
        chartData={caloriesChartData}
      />
      <FullscreenChartModal
        open={fullscreenChart === 'distance'}
        onClose={handleCloseFullscreen}
        title="Weekly Distance - Full View"
        chartType="distance"
        chartData={distanceChartData}
      />
      <FullscreenChartModal
        open={fullscreenChart === 'workouts'}
        onClose={handleCloseFullscreen}
        title="Weekly Workouts - Full View"
        chartType="workouts"
        chartData={workoutsChartData}
      />
    </Box>
  );
};

export default TrainingLoad;
