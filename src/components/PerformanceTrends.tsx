import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Modal,
  IconButton,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { WorkoutSummary } from '@/types';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PerformanceTrendsProps {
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

const PerformanceTrends: React.FC<PerformanceTrendsProps> = ({ workouts }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleOpenFullscreen = () => {
    setIsFullscreen(true);
  };

  const handleCloseFullscreen = () => {
    setIsFullscreen(false);
  };

  if (workouts.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" align="center" color="text.secondary">
          No workout data available for the selected period
        </Typography>
      </Paper>
    );
  }

  // Prepare data for trends chart
  const dates = workouts.map(w => w.Date);
  const avgHRData = workouts.map(w => w['Avg HR']);
  const avgCadenceData = workouts.map(w => w['Avg cadence']);
  const avgSpeedData = workouts.map(w => w['Avg speed']);

  const chartData = {
    labels: dates,
    datasets: [
      {
        label: 'Avg Heart Rate (bpm)',
        data: avgHRData,
        borderColor: 'rgb(239, 83, 80)',
        backgroundColor: 'rgba(239, 83, 80, 0.1)',
        fill: false,
        yAxisID: 'y',
      },
      {
        label: 'Avg Cadence (rpm)',
        data: avgCadenceData,
        borderColor: 'rgb(66, 133, 244)',
        backgroundColor: 'rgba(66, 133, 244, 0.1)',
        fill: false,
        yAxisID: 'y1',
      },
      {
        label: 'Avg Speed (km/h)',
        data: avgSpeedData,
        borderColor: 'rgb(102, 187, 106)',
        backgroundColor: 'rgba(102, 187, 106, 0.1)',
        fill: false,
        yAxisID: 'y2',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Heart Rate (bpm)',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        title: {
          display: true,
          text: 'Cadence (rpm)',
        },
      },
      y2: {
        type: 'linear' as const,
        display: false,
      },
    },
  };

  // Fullscreen chart options - enhanced for better visibility
  const fullscreenChartOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            size: 16
          }
        }
      }
    },
    scales: {
      ...chartOptions.scales,
      y: {
        ...chartOptions.scales.y,
        title: {
          display: true,
          text: 'Heart Rate (bpm)',
          font: {
            size: 14
          }
        },
        ticks: {
          font: {
            size: 12
          }
        }
      },
      y1: {
        ...chartOptions.scales.y1,
        title: {
          display: true,
          text: 'Cadence (rpm)',
          font: {
            size: 14
          }
        },
        ticks: {
          font: {
            size: 12
          }
        }
      }
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Performance Trends Over Time
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Track how your key metrics change over your training period
      </Typography>
      
      <Paper sx={{ p: 2, mt: 2, position: 'relative' }}>
        <IconButton 
          onClick={handleOpenFullscreen}
          sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}
          size="small"
        >
          <FullscreenIcon />
        </IconButton>
        <Box sx={{ height: 400 }}>
          <Line options={chartOptions} data={chartData} />
        </Box>
      </Paper>

      {/* Fullscreen Modal */}
      <Modal
        open={isFullscreen}
        onClose={handleCloseFullscreen}
        aria-labelledby="performance-trends-modal"
      >
        <Box sx={modalStyle}>
          <AppBar position="static" elevation={0} sx={{ mb: 2 }}>
            <Toolbar>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Performance Trends - Full View
              </Typography>
              <IconButton color="inherit" onClick={handleCloseFullscreen}>
                <CloseIcon />
              </IconButton>
            </Toolbar>
          </AppBar>
          <Box sx={{ height: 'calc(100% - 70px)' }}>
            <Line options={fullscreenChartOptions} data={chartData} />
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default PerformanceTrends;
