import React, { useMemo, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Modal,
  IconButton,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { WorkoutSummary } from '@/types';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface TrainingLoadProps {
  workouts: WorkoutSummary[];
}

// Fullscreen modal style
const modalStyle = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90vw',
  height: '85vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  overflow: 'auto'
};

// Chart colors map
const chartColors: Record<string, string> = {
  calories: 'rgb(239, 83, 80)',
  distance: 'rgb(66, 133, 244)',
  workouts: 'rgb(102, 187, 106)',
};

// Reusable fullscreen modal component
interface FullscreenChartModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  chartType: 'calories' | 'distance' | 'workouts';
  chartData: any;
}

const FullscreenChartModal: React.FC<FullscreenChartModalProps> = ({
  open,
  onClose,
  title,
  chartType,
  chartData
}) => {
  const fullscreenChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: title, font: { size: 18 } }
    },
    scales: {
      x: { beginAtZero: true },
      y: { beginAtZero: true }
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        <AppBar
          position="static"
          elevation={0}
          sx={{ mb: 2, bgcolor: chartColors[chartType], color: '#fff' }}
        >
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              {title}
            </Typography>
            <IconButton color="inherit" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Box sx={{ height: 'calc(100% - 70px)' }}>
          <Bar options={fullscreenChartOptions} data={chartData} />
        </Box>
      </Box>
    </Modal>
  );
};

const TrainingLoad: React.FC<TrainingLoadProps> = ({ workouts }) => {
  const [fullscreenChart, setFullscreenChart] = useState<string | null>(null);

  const getWeekNumber = (date: Date): number => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  const handleOpenFullscreen = (chartType: string) => setFullscreenChart(chartType);
  const handleCloseFullscreen = () => setFullscreenChart(null);

  if (workouts.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" align="center" color="text.secondary">
          No workout data available for the selected period
        </Typography>
      </Paper>
    );
  }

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

  // Small chart options with hover effect
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' as const } },
    interaction: { mode: 'index' as const, intersect: false },
    hover: { mode: 'nearest' as const, intersect: true },
    scales: { x: { beginAtZero: true }, y: { beginAtZero: true } }
  };

  const caloriesChartData = {
    labels: weekLabels,
    datasets: [
      {
        label: 'Calories per Week',
        data: weeklyCalories,
        backgroundColor: chartColors.calories.replace('rgb', 'rgba').replace(')', ', 0.5)'),
        borderColor: chartColors.calories,
        borderWidth: 1
      },
    ],
  };

  const distanceChartData = {
    labels: weekLabels,
    datasets: [
      {
        label: 'Distance per Week (km)',
        data: weeklyDistance,
        backgroundColor: chartColors.distance.replace('rgb', 'rgba').replace(')', ', 0.5)'),
        borderColor: chartColors.distance,
        borderWidth: 1
      },
    ],
  };

  const workoutsChartData = {
    labels: weekLabels,
    datasets: [
      {
        label: 'Workouts per Week',
        data: weeklyWorkouts,
        backgroundColor: chartColors.workouts.replace('rgb', 'rgba').replace(')', ', 0.5)'),
        borderColor: chartColors.workouts,
        borderWidth: 1
      },
    ],
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Training Load Analysis</Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Track your weekly training volume and consistency
      </Typography>

      <Grid container spacing={3}>
        {[
          { chartType: 'calories', title: 'Weekly Calories', data: caloriesChartData },
          { chartType: 'distance', title: 'Weekly Distance', data: distanceChartData },
          { chartType: 'workouts', title: 'Weekly Workouts', data: workoutsChartData },
        ].map(({ chartType, title, data }) => (
          <Grid item xs={12} md={6} key={chartType}>
            <Paper sx={{ p: 2, position: 'relative', '&:hover': { boxShadow: 6 } }}>
              <IconButton 
                onClick={() => handleOpenFullscreen(chartType)}
                sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}
                size="small"
              >
                <FullscreenIcon />
              </IconButton>
              <Typography variant="h6" gutterBottom>{title}</Typography>
              <Box sx={{ height: 300 }}>
                <Bar options={chartOptions} data={data} />
              </Box>
            </Paper>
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

