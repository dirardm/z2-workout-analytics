import React, { useState } from 'react';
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
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import { WorkoutSummary } from '@/types';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import TimerIcon from '@mui/icons-material/Timer';
import SpeedIcon from '@mui/icons-material/Speed';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShowChartIcon from '@mui/icons-material/ShowChart';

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

interface CorrelationAnalysisProps {
  workouts: WorkoutSummary[];
}
// Add this right after your imports in CorrelationAnalysis.tsx
const chartColors: Record<string, { main: string; light: string }> = {
  hrCadence: {
    main: 'rgb(239, 83, 80)',
    light: 'rgba(239, 83, 80, 0.3)'
  },
  durationCalories: {
    main: 'rgb(66, 133, 244)',
    light: 'rgba(66, 133, 244, 0.3)'
  },
  speedDistance: {
    main: 'rgb(102, 187, 106)',
    light: 'rgba(102, 187, 106, 0.3)'
  },
};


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

const CorrelationAnalysis: React.FC<CorrelationAnalysisProps> = ({ workouts }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenChart, setFullscreenChart] = useState<'hrCadence' | 'durationCalories' | 'speedDistance' | null>(null);
  const theme = useTheme();

  const handleOpenFullscreen = (chartType: 'hrCadence' | 'durationCalories' | 'speedDistance') => {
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

  // Prepare data (EXACTLY THE SAME CONTENT)
  const hrCadenceData = workouts.map(w => ({ x: w['Avg cadence'], y: w['Avg HR'] }));
  const durationCaloriesData = workouts.map(w => {
    const parts = w.Duration.split(':').map(Number);
    let minutes = 0;
    if (parts.length === 2) minutes = parts[0] + parts[1] / 60;
    if (parts.length === 3) minutes = parts[0]*60 + parts[1] + parts[2]/60;
    return { x: minutes, y: w.Calories };
  });
  const speedDistanceData = workouts.map(w => ({ x: w['Avg speed'], y: w.Distance }));

  // Chart datasets with EXACT same colors as PerformanceTrends
  const hrCadenceChartData = {
    datasets: [
      {
        label: 'HR vs Cadence',
        data: hrCadenceData,
        backgroundColor: 'rgb(239, 83, 80)',
        borderColor: 'rgb(239, 83, 80)',
        borderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };
  const durationCaloriesChartData = {
    datasets: [
      {
        label: 'Duration vs Calories',
        data: durationCaloriesData,
        backgroundColor: 'rgb(66, 133, 244)',
        borderColor: 'rgb(66, 133, 244)',
        borderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };
  const speedDistanceChartData = {
    datasets: [
      {
        label: 'Speed vs Distance',
        data: speedDistanceData,
        backgroundColor: 'rgb(102, 187, 106)',
        borderColor: 'rgb(102, 187, 106)',
        borderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };

  // EXACT same base chart options as PerformanceTrends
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
            weight: '600' as const,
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

  const scatterOptions = {
    ...baseChartOptions,
    scales: {
      ...baseChartOptions.scales,
      y: {
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
        }
      },
    },
  };

  // EXACT same fullscreen chart options as PerformanceTrends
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
            weight: '600' as const,
          }
        }
      }
    },
  };

  // EXACT same ChartContainer component as PerformanceTrends (for charts only)
  const ChartContainer: React.FC<{ 
    children: React.ReactNode; 
    title: string; 
    icon: React.ReactNode;
    chartType: 'hrCadence' | 'durationCalories' | 'speedDistance';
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

  // Separate InfoContainer for interpretation card (NO fullscreen button)
  const InfoContainer: React.FC<{ 
    children: React.ReactNode; 
    title: string; 
    icon: React.ReactNode;
  }> = ({ children, title, icon }) => (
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
    </Paper>
  );

  // Correlation calculation (EXACTLY THE SAME)
  const calculateCorrelation = (data: {x:number,y:number}[]) => {
    if (data.length<2) return 0;
    const n=data.length; let sumX=0,sumY=0,sumXY=0,sumX2=0,sumY2=0;
    data.forEach(p=>{sumX+=p.x;sumY+=p.y;sumXY+=p.x*p.y;sumX2+=p.x*p.x;sumY2+=p.y*p.y});
    const num = n*sumXY - sumX*sumY;
    const den = Math.sqrt((n*sumX2-sumX*sumX)*(n*sumY2-sumY*sumY));
    return den!==0 ? num/den : 0;
  };

  const hrCadenceCorr = calculateCorrelation(hrCadenceData);
  const durationCaloriesCorr = calculateCorrelation(durationCaloriesData);
  const speedDistanceCorr = calculateCorrelation(speedDistanceData);

  const getFullscreenTitle = () => {
    if (fullscreenChart === 'hrCadence') return "Heart Rate vs Cadence - Full View";
    if (fullscreenChart === 'durationCalories') return "Duration vs Calories - Full View";
    if (fullscreenChart === 'speedDistance') return "Speed vs Distance - Full View";
    return "Correlation Analysis - Full View";
  };

  const getFullscreenIcon = () => {
    if (fullscreenChart === 'hrCadence') return <MonitorHeartIcon />;
    if (fullscreenChart === 'durationCalories') return <TimerIcon />;
    if (fullscreenChart === 'speedDistance') return <SpeedIcon />;
    return <ShowChartIcon />;
  };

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
             Correlation Analysis
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Explore relationships between different metrics in your training
          </Typography>
        </Box>
      </Box>
      
      <Grid container spacing={3}>
        {/* Chart 1: HR vs Cadence */}
        <Grid item xs={12} lg={6}>
          <ChartContainer 
            title="Heart Rate vs Cadence" 
            icon={<MonitorHeartIcon />}
            chartType="hrCadence"
          >
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 600,
                color: 'rgb(239, 83, 80)',
                mb: 2
              }}
            >
              Correlation: {hrCadenceCorr.toFixed(2)}
            </Typography>
            <Box sx={{ height: 300, width: '100%', position: 'relative' }}>
              <Scatter options={scatterOptions} data={hrCadenceChartData} />
            </Box>
          </ChartContainer>
        </Grid>

        {/* Chart 2: Duration vs Calories */}
        <Grid item xs={12} lg={6}>
          <ChartContainer 
            title="Duration vs Calories" 
            icon={<TimerIcon />}
            chartType="durationCalories"
          >
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 600,
                color: 'rgb(66, 133, 244)',
                mb: 2
              }}
            >
              Correlation: {durationCaloriesCorr.toFixed(2)}
            </Typography>
            <Box sx={{ height: 300, width: '100%', position: 'relative' }}>
              <Scatter options={scatterOptions} data={durationCaloriesChartData} />
            </Box>
          </ChartContainer>
        </Grid>

        {/* Chart 3: Speed vs Distance */}
        <Grid item xs={12} lg={6}>
          <ChartContainer 
            title="Speed vs Distance" 
            icon={<SpeedIcon />}
            chartType="speedDistance"
          >
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 600,
                color: 'rgb(102, 187, 106)',
                mb: 2
              }}
            >
              Correlation: {speedDistanceCorr.toFixed(2)}
            </Typography>
            <Box sx={{ height: 300, width: '100%', position: 'relative' }}>
              <Scatter options={scatterOptions} data={speedDistanceChartData} />
            </Box>
          </ChartContainer>
        </Grid>

        {/* Interpretation Card - NO fullscreen functionality */}
        <Grid item xs={12} lg={6}>
          <InfoContainer 
            title="Correlation Interpretation" 
            icon={<ShowChartIcon />}
          >
            <Box sx={{ space: 2 }}>
              <Typography variant="body2" paragraph sx={{ fontWeight: 500 }}>
                <strong>Heart Rate vs Cadence:</strong> Positive correlation indicates higher cadence increases heart rate.
              </Typography>
              <Typography variant="body2" paragraph sx={{ fontWeight: 500 }}>
                <strong>Duration vs Calories:</strong> Longer workouts burn more calories, positive correlation.
              </Typography>
              <Typography variant="body2" paragraph sx={{ fontWeight: 500 }}>
                <strong>Speed vs Distance:</strong> Faster workouts cover more distance, positive correlation.
              </Typography>
            </Box>
          </InfoContainer>
        </Grid>
      </Grid>

      {/* EXACT same modal as PerformanceTrends */}
      <Modal
        open={isFullscreen}
        onClose={handleCloseFullscreen}
        aria-labelledby="correlation-analysis-modal"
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
                <Scatter 
                  options={{ 
                    ...scatterOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={hrCadenceChartData} 
                />
              </Box>
            )}
            {fullscreenChart === 'durationCalories' && (
              <Box sx={{ 
                height: '90%', 
                width: '95%', 
                position: 'relative',
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
                borderRadius: 3,
                p: 3,
              }}>
                <Scatter 
                  options={{ 
                    ...scatterOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={durationCaloriesChartData} 
                />
              </Box>
            )}
            {fullscreenChart === 'speedDistance' && (
              <Box sx={{ 
                height: '90%', 
                width: '95%', 
                position: 'relative',
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
                borderRadius: 3,
                p: 3,
              }}>
                <Scatter 
                  options={{ 
                    ...scatterOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={speedDistanceChartData} 
                />
              </Box>
            )}
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default CorrelationAnalysis;
