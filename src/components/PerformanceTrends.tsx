import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Modal,
  IconButton,
  AppBar,
  Toolbar,
  Grid,
  useTheme,
  Tooltip
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { WorkoutSummary } from '@/types';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import SpeedIcon from '@mui/icons-material/Speed';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

interface PerformanceTrendsProps {
  workouts: WorkoutSummary[];
}

// Fullscreen modal style with visual enhancements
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
const chartColors: Record<string, { main: string; light: string }> = {
  hrCadence: { main: '#f38ba8', light: 'rgba(243,139,168,0.3)' },
  hrSpeed:   { main: '#a6e3a1', light: 'rgba(166,227,161,0.3)' },
};

const PerformanceTrends: React.FC<PerformanceTrendsProps> = ({ workouts }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenChart, setFullscreenChart] = useState<'hrCadence' | 'hrSpeed' | null>(null);
  const theme = useTheme();

  const handleOpenFullscreen = (chartType: 'hrCadence' | 'hrSpeed') => {
    setFullscreenChart(chartType);
    setIsFullscreen(true);
  };

  const handleCloseFullscreen = () => {
    setIsFullscreen(false);
    setFullscreenChart(null);
  };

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

  // Prepare data for trends charts
  const dates = workouts.map(w => w.Date);
  const avgHRData = workouts.map(w => w['Avg HR']);
  const avgCadenceData = workouts.map(w => w['Avg cadence']);
  const avgSpeedData = workouts.map(w => w['Avg speed']);

  // Chart 1: HR and Cadence
  const hrCadenceChartData = {
    labels: dates,
    datasets: [
      {
        label: 'Avg Heart Rate (bpm)',
        data: avgHRData,
        borderColor: '#f38ba8',
        backgroundColor: 'rgba(243,139,168,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#f38ba8',
        pointBorderColor: '#1e1e2e',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: 'y',
        pointHoverBackgroundColor: '#cdd6f4',
        pointHoverBorderColor: '#f38ba8',
      },
      {
        label: 'Avg Cadence (spm)',
        data: avgCadenceData,
        borderColor: '#89b4fa',
        backgroundColor: 'rgba(137,180,250,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#89b4fa',
        pointBorderColor: '#1e1e2e',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: 'y1',
        pointHoverBackgroundColor: '#cdd6f4',
        pointHoverBorderColor: '#89b4fa',
      },
    ],
  };

  // Chart 2: HR and Speed
  const hrSpeedChartData = {
    labels: dates,
    datasets: [
      {
        label: 'Avg Heart Rate (bpm)',
        data: avgHRData,
        borderColor: '#f38ba8',
        backgroundColor: 'rgba(243,139,168,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#f38ba8',
        pointBorderColor: '#1e1e2e',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: 'y',
        pointHoverBackgroundColor: '#cdd6f4',
        pointHoverBorderColor: '#f38ba8',
      },
      {
        label: 'Avg Speed (km/h)',
        data: avgSpeedData,
        borderColor: '#a6e3a1',
        backgroundColor: 'rgba(166,227,161,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#a6e3a1',
        pointBorderColor: '#1e1e2e',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: 'y1',
        pointHoverBackgroundColor: '#cdd6f4',
        pointHoverBorderColor: '#a6e3a1',
      },
    ],
  };

  const baseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            weight: 600,
          }
        }
      },
      tooltip: {
        backgroundColor: theme.palette.background.paper,
        titleColor: theme.palette.text.primary,
        bodyColor: theme.palette.text.primary,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        cornerRadius: 3,
        displayColors: true,
        usePointStyle: true,
        padding: 12,
        boxPadding: 6,
      }
    },
    scales: {
      x: {
        grid: {
       		display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
          maxRotation: 45,
          minRotation: 45,
        }
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
    },
  };

  const hrCadenceChartOptions = {
    ...baseChartOptions,
    scales: {
      ...baseChartOptions.scales,
      y: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Heart Rate (bpm)',
          color: theme.palette.error.main,
          font: {
            weight: 600,
          }
        },
        grid: {
       		display: false,
        },
        ticks: {
          color: theme.palette.error.main,
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        position: 'right' as const,
        grid: {
          display: false,
        },
        title: {
          display: true,
          text: 'Cadence (spm)',
          color: theme.palette.secondary.main,
          font: {
            weight: 600,
          }
        },
        ticks: {
          color: theme.palette.secondary.main,
        }
      },
    },
  };

  const hrSpeedChartOptions = {
    ...baseChartOptions,
    scales: {
      ...baseChartOptions.scales,
      y: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Heart Rate (bpm)',
          color: theme.palette.error.main,
          font: {
            weight: 600,
          }
        },
        grid: {
  		display: false,
        },
        ticks: {
          color: theme.palette.error.main,
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        position: 'right' as const,
        grid: {
          display: false,
        },
        title: {
          display: true,
          text: 'Speed (km/h)',
          color: theme.palette.primary.main,
          font: {
            weight: 600,
          }
        },
        ticks: {
          color: theme.palette.primary.main,
        }
      },
    },
  };

  // Enhanced fullscreen chart options with better spacing
  const fullscreenChartOptions = {
    ...baseChartOptions,
    plugins: {
      ...baseChartOptions.plugins,
      legend: {
        ...baseChartOptions.plugins?.legend,
        labels: {
          ...baseChartOptions.plugins?.legend?.labels,
          font: {
            size: 16,
            weight: 600,
          }
        }
      }
    },
    scales: {
      ...baseChartOptions.scales,
      x: {
        ...baseChartOptions.scales?.x,
        ticks: {
          ...baseChartOptions.scales?.x?.ticks,
          font: {
            size: 14,
          }
        }
      },
      y: {
        ...hrCadenceChartOptions.scales?.y,
        ticks: {
          ...hrCadenceChartOptions.scales?.y?.ticks,
          font: {
            size: 14,
          }
        },
        title: {
          ...hrCadenceChartOptions.scales?.y?.title,
          font: {
            size: 16,
          }
        }
      },
      y1: {
        ...hrCadenceChartOptions.scales?.y1,
        ticks: {
          ...hrCadenceChartOptions.scales?.y1?.ticks,
          font: {
            size: 14,
          }
        },
        title: {
          ...hrCadenceChartOptions.scales?.y1?.title,
          font: {
            size: 16,
          }
        }
      }
    },
  };

  const ChartContainer: React.FC<{ 
    children: React.ReactNode; 
    title: string; 
    icon: React.ReactNode;
    chartType: 'hrCadence' | 'hrSpeed';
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

  const getFullscreenTitle = () => {
    if (fullscreenChart === 'hrCadence') return "Heart Rate vs Cadence - Full View";
    if (fullscreenChart === 'hrSpeed') return "Heart Rate vs Speed - Full View";
    return "Performance Trends - Full View";
  };

  const getFullscreenIcon = () => {
    if (fullscreenChart === 'hrCadence') return <MonitorHeartIcon />;
    if (fullscreenChart === 'hrSpeed') return <SpeedIcon />;
    return <TrendingUpIcon />;
  };

  return (
    <Box>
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
            Performance Trends Over Time
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Track how your key metrics evolve throughout your training journey
          </Typography>
        </Box>
      </Box>
      
      <Grid container spacing={3}>
        {/* Chart 1: HR and Cadence */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartContainer 
            title="Heart Rate vs Cadence" 
            icon={<MonitorHeartIcon />}
            chartType="hrCadence"
          >
            <Box sx={{ height: 350, width: '100%', position: 'relative' }}>
              <Line 
                options={hrCadenceChartOptions} 
                data={hrCadenceChartData} 
              />
            </Box>
          </ChartContainer>
        </Grid>

        {/* Chart 2: HR and Speed */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartContainer 
            title="Heart Rate vs Speed" 
            icon={<SpeedIcon />}
            chartType="hrSpeed"
          >
            <Box sx={{ height: 350, width: '100%', position: 'relative' }}>
              <Line 
                options={hrSpeedChartOptions} 
                data={hrSpeedChartData} 
              />
            </Box>
          </ChartContainer>
        </Grid>
      </Grid>

      {/* Fullscreen Modal - Shows only one chart */}
      <Modal
        open={isFullscreen}
        onClose={handleCloseFullscreen}
        aria-labelledby="performance-trends-modal"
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
      <Box sx={{ color: chartColors[fullscreenChart || 'hrCadence'].main }}>
        {getFullscreenIcon()}
      </Box>
      <Typography 
        variant="h6" 
        component="div" 
        sx={{ 
          fontWeight: 600,
          color: chartColors[fullscreenChart || 'hrCadence'].main,
        }}
      >
        {getFullscreenTitle()}
      </Typography>
    </Box>
    <Tooltip title="Close" arrow>
      <IconButton
        sx={{
          color: chartColors[fullscreenChart || 'hrCadence'].main,
          transition: 'all 0.3s ease',
          '&:hover': {
            background: chartColors[fullscreenChart || 'hrCadence'].main,
            color: 'white',
            transform: 'scale(1.1)',
          }
        }}
        onClick={handleCloseFullscreen}
      >
        <CloseIcon />
      </IconButton>
    </Tooltip>
  </Toolbar>
</AppBar>


          <Box sx={{ 
            p: 3, 
            height: 'calc(100% - 64px)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            {fullscreenChart === 'hrCadence' && (
              <Box sx={{ 
                height: '90%', 
                width: '95%', 
                position: 'relative',
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
                borderRadius: 3,
                p: 3,
              }}>
                <Line 
                  options={{ 
                    ...hrCadenceChartOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={hrCadenceChartData} 
                />
              </Box>
            )}
            {fullscreenChart === 'hrSpeed' && (
              <Box sx={{ 
                height: '90%', 
                width: '95%', 
                position: 'relative',
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
                borderRadius: 3,
                p: 3,
              }}>
                <Line 
                  options={{ 
                    ...hrSpeedChartOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={hrSpeedChartData} 
                />
              </Box>
            )}
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default PerformanceTrends;
