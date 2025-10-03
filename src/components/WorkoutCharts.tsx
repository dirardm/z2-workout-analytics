import React, { useState, useMemo, useEffect } from 'react';
import { format, parse } from 'date-fns';
import { 
  Box, 
  Button, 
  Modal, 
  Typography, 
  Grid, 
  Paper,
  Card,
  CardContent,
  IconButton,
  alpha,
  useTheme,
  AppBar,
  Toolbar,
  Tooltip
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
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
import { WorkoutSummary, TimeSeriesData } from '@/types';
import { 
  Fullscreen, 
  FullscreenExit, 
  Favorite, 
  TrendingUp,
  Speed,
  Close,
  MonitorHeart,
  DirectionsRun
} from '@mui/icons-material';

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

interface WorkoutChartsProps {
  workout: WorkoutSummary;
  hrData: {
    '75min': TimeSeriesData[];
    '120min': TimeSeriesData[];
  };
  cadenceData: {
    '75min': TimeSeriesData[];
    '120min': TimeSeriesData[];
  };
}

// Modern color palette matching PerformanceTrends
const CHART_COLORS = {
  heartRate: {
    primary: '#ef5350',
    light: 'rgba(239, 83, 80, 0.1)',
    gradient: 'rgba(239, 83, 80, 0.3)'
  },
  cadence: {
    primary: '#42a5f5',
    light: 'rgba(66, 133, 244, 0.1)',
    gradient: 'rgba(66, 133, 244, 0.3)'
  }
};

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

// Helper function to normalize dates to a consistent format
const normalizeDate = (dateString: string): string => {
  if (!dateString) return '';
  
  // Remove any non-numeric characters except slashes
  const cleanDate = dateString.replace(/[^\d/]/g, '');
  
  // Split into parts
  const parts = cleanDate.split('/');
  if (parts.length !== 3) return cleanDate;
  
  // Ensure two-digit day and month
  const day = parts[0].padStart(2, '0');
  const month = parts[1].padStart(2, '0');
  const year = parts[2];
  
  return `${day}/${month}/${year}`;
};

// Helper function to find the correct date key in a dataset item
const findDateKey = (item: TimeSeriesData, targetDate: string): string | null => {
  const normalizedTarget = normalizeDate(targetDate);
  
  // Check all keys in the item
  for (const key of Object.keys(item)) {
    if (key === 'time') continue;
    
    const normalizedKey = normalizeDate(key);
    if (normalizedKey === normalizedTarget) {
      return key;
    }
  }
  
  return null;
};

// Standard deviation calculation function
const calculateStdDev = (values: number[]): number => {
  if (values.length === 0) return 0;
  
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const squareDiffs = values.map(value => Math.pow(value - avg, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquareDiff);
};

const WorkoutCharts: React.FC<WorkoutChartsProps> = ({
  workout,
  hrData,
  cadenceData,
}) => {
  const [fullScreenChart, setFullScreenChart] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Extract values from a dataset for a specific date
  const extractValues = (dataset: TimeSeriesData[], date: string) => {
    if (!dataset || dataset.length === 0) return [];
    
    return dataset
      .map(item => {
        const dateKey = findDateKey(item, date);
        if (!dateKey || item[dateKey] === undefined) return null;
        
        return {
          time: item.time,
          value: item[dateKey]
        };
      })
      .filter(Boolean) as { time: number; value: number }[];
  };

  // Check all datasets for the workout date
  const getAllValuesForDate = (data: { '75min': TimeSeriesData[]; '120min': TimeSeriesData[] }, date: string) => {
    // Try 75min dataset first
    let values = extractValues(data['75min'], date);
    
    // If no values found in 75min, try 120min
    if (values.length === 0) {
      values = extractValues(data['120min'], date);
    }
    
    return values;
  };

  // Get HR values
  const hrValues = useMemo(() => {
    return getAllValuesForDate(hrData, workout.Date);
  }, [hrData, workout.Date]);

  // Get cadence values
  const cadenceValues = useMemo(() => {
    return getAllValuesForDate(cadenceData, workout.Date);
  }, [cadenceData, workout.Date]);

  // Calculate metrics for cards
  const hrMetrics = useMemo(() => {
    if (hrValues.length === 0) return null;
    const values = hrValues.map(d => d.value);
    return {
      avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      max: Math.max(...values),
      min: Math.min(...values),
      variability: Math.round((Math.max(...values) - Math.min(...values)) / values.length * 10) / 10
    };
  }, [hrValues]);

  const cadenceMetrics = useMemo(() => {
    if (cadenceValues.length === 0) return null;
    const values = cadenceValues.map(d => d.value);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = calculateStdDev(values);
    const consistency = Math.round((1 - (stdDev / avg)) * 100);
    
    return {
      avg: Math.round(avg),
      max: Math.max(...values),
      min: Math.min(...values),
      consistency: Math.max(0, Math.min(100, consistency)) // Clamp between 0-100
    };
  }, [cadenceValues]);

  // Enhanced chart options with modern styling matching PerformanceTrends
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
        },
        title: {
          display: true,
          text: 'Time (minutes)',
          color: theme.palette.text.secondary,
          font: {
            weight: '600' as const,
          }
        },
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 6,
        borderWidth: 2,
      },
      line: {
        tension: 0.4,
        borderWidth: 3,
      }
    },
  };

  const hrChartOptions = {
    ...baseChartOptions,
    scales: {
      ...baseChartOptions.scales,
      y: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          color: CHART_COLORS.heartRate.primary,
        },
        title: {
          display: true,
          text: 'Heart Rate (bpm)',
          color: CHART_COLORS.heartRate.primary,
          font: {
            weight: '600' as const,
          }
        },
      },
    },
  };

  const cadenceChartOptions = {
    ...baseChartOptions,
    scales: {
      ...baseChartOptions.scales,
      y: {
        type: 'linear' as const,
        display: true,
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          color: CHART_COLORS.cadence.primary,
        },
        title: {
          display: true,
          text: 'Cadence (spm)',
          color: CHART_COLORS.cadence.primary,
          font: {
            weight: '600' as const,
          }
        },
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
            weight: '600' as const,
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
        ...hrChartOptions.scales?.y,
        ticks: {
          ...hrChartOptions.scales?.y?.ticks,
          font: {
            size: 14,
          }
        },
        title: {
          ...hrChartOptions.scales?.y?.title,
          font: {
            size: 16,
          }
        }
      },
    },
  };

  // Prepare HR chart data with enhanced styling
  const hrChartData = useMemo(() => {
    const labels = hrValues.map(d => d.time);
    const data = hrValues.map(d => d.value);
    
    return {
      labels: labels,
      datasets: [
        {
          label: 'Heart Rate (bpm)',
          data: data,
          borderColor: CHART_COLORS.heartRate.primary,
          backgroundColor: CHART_COLORS.heartRate.light,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: CHART_COLORS.heartRate.primary,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: CHART_COLORS.heartRate.primary,
        },
      ],
    };
  }, [hrValues]);

  // Prepare cadence chart data with enhanced styling
  const cadenceChartData = useMemo(() => {
    const labels = cadenceValues.map(d => d.time);
    const data = cadenceValues.map(d => d.value);
    
    return {
      labels: labels,
      datasets: [
        {
          label: 'Cadence (spm)',
          data: data,
          borderColor: CHART_COLORS.cadence.primary,
          backgroundColor: CHART_COLORS.cadence.light,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: CHART_COLORS.cadence.primary,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: CHART_COLORS.cadence.primary,
        },
      ],
    };
  }, [cadenceValues]);

  const handleFullScreen = (chartType: string) => {
    setFullScreenChart(chartType);
  };

  const handleCloseFullScreen = () => {
    setFullScreenChart(null);
  };

  // Debug effect to log information about the data matching
  useEffect(() => {
    let debug = `Workout Date: ${workout.Date}\n`;
    debug += `Normalized Workout Date: ${normalizeDate(workout.Date)}\n`;
    
    // Check both datasets for HR
    if (hrData['75min'] && hrData['75min'].length > 0) {
      debug += `HR 75min Dataset Keys: ${Object.keys(hrData['75min'][0]).filter(k => k !== 'time').join(', ')}\n`;
      
      const hasDate75min = hrData['75min'].some(item => {
        const dateKey = findDateKey(item, workout.Date);
        return dateKey !== null && item[dateKey] !== undefined;
      });
      
      debug += `Workout date found in HR 75min dataset: ${hasDate75min}\n`;
    }
    
    if (hrData['120min'] && hrData['120min'].length > 0) {
      debug += `HR 120min Dataset Keys: ${Object.keys(hrData['120min'][0]).filter(k => k !== 'time').join(', ')}\n`;
      
      const hasDate120min = hrData['120min'].some(item => {
        const dateKey = findDateKey(item, workout.Date);
        return dateKey !== null && item[dateKey] !== undefined;
      });
      
      debug += `Workout date found in HR 120min dataset: ${hasDate120min}\n`;
    }
    
    // Check both datasets for cadence
    if (cadenceData['75min'] && cadenceData['75min'].length > 0) {
      debug += `Cadence 75min Dataset Keys: ${Object.keys(cadenceData['75min'][0]).filter(k => k !== 'time').join(', ')}\n`;
      
      const hasDate75min = cadenceData['75min'].some(item => {
        const dateKey = findDateKey(item, workout.Date);
        return dateKey !== null && item[dateKey] !== undefined;
      });
      
      debug += `Workout date found in Cadence 75min dataset: ${hasDate75min}\n`;
    }
    
    if (cadenceData['120min'] && cadenceData['120min'].length > 0) {
      debug += `Cadence 120min Dataset Keys: ${Object.keys(cadenceData['120min'][0]).filter(k => k !== 'time').join(', ')}\n`;
      
      const hasDate120min = cadenceData['120min'].some(item => {
        const dateKey = findDateKey(item, workout.Date);
        return dateKey !== null && item[dateKey] !== undefined;
      });
      
      debug += `Workout date found in Cadence 120min dataset: ${hasDate120min}\n`;
    }
    
    debug += `HR Values Count: ${hrValues.length}\n`;
    debug += `Cadence Values Count: ${cadenceValues.length}\n`;
    
    setDebugInfo(debug);
    
    // Log to console for easier debugging
    console.log(debug);
  }, [workout, hrData, cadenceData, hrValues, cadenceValues]);

  // Enhanced Chart Container Component matching PerformanceTrends
  const ChartContainer: React.FC<{ 
    children: React.ReactNode; 
    title: string; 
    icon: React.ReactNode;
    chartType: string;
    metrics: any;
  }> = ({ children, title, icon, chartType, metrics }) => (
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
          background: `linear-gradient(90deg, ${
            chartType === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary
          }, ${theme.palette.secondary.main})`,
          borderRadius: '3px 3px 0 0',
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box 
            sx={{ 
              color: chartType === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary, 
              mr: 1.5,
              background: `${chartType === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary}15`,
              borderRadius: 3,
              p: 1,
              transition: 'all 0.3s ease',
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600,
                background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${
                  chartType === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary
                })`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {title}
            </Typography>
            {metrics && (
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                Avg: {metrics.avg} {chartType === 'hr' ? 'bpm' : 'spm'} • Max: {metrics.max} {chartType === 'hr' ? 'bpm' : 'spm'}
              </Typography>
            )}
          </Box>
        </Box>
        <Tooltip title="Fullscreen view" arrow>
          <IconButton 
            onClick={() => handleFullScreen(chartType)}
            sx={{ 
              background: `${chartType === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary}15`,
              transition: 'all 0.3s ease',
              '&:hover': {
                background: chartType === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary,
                color: 'white',
                transform: 'scale(1.1)',
              }
            }}
            size="small"
          >
            <Fullscreen />
          </IconButton>
        </Tooltip>
      </Box>
      {children}
    </Paper>
  );

  // Enhanced Metric Card Component
  const MetricCard: React.FC<{
    title: string;
    icon: React.ReactNode;
    metrics: any;
    color: string;
    chartType: 'hr' | 'cadence';
  }> = ({ title, icon, metrics, color, chartType }) => (
    <Card 
      sx={{ 
        background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${color}08)`,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 3,
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[4],
          border: `1px solid ${color}30`,
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${color}, ${theme.palette.secondary.main})`,
          borderRadius: '3px 3px 0 0',
        }
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Box 
            sx={{ 
              color: color, 
              background: `${color}15`,
              borderRadius: 3,
              p: 0.5,
            }}
          >
            {icon}
          </Box>
          <Typography variant="h6" fontWeight="600" sx={{ fontSize: '1rem' }}>
            {title}
          </Typography>
        </Box>
        <Grid container spacing={1}>
          {chartType === 'hr' ? (
            <>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Average</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.avg} bpm</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Maximum</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.max} bpm</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Minimum</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.min} bpm</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Variability</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.variability}</Typography>
              </Grid>
            </>
          ) : (
            <>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Average</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.avg} spm</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Maximum</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.max} spm</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Minimum</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.min} spm</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Consistency</Typography>
                <Typography variant="h6" fontWeight="700" sx={{ color }}>{metrics.consistency}%</Typography>
              </Grid>
            </>
          )}
        </Grid>
      </CardContent>
    </Card>
  );

  const getFullscreenTitle = () => {
    if (fullScreenChart === 'hr') return "Heart Rate Analysis - Full View";
    if (fullScreenChart === 'cadence') return "Cadence Analysis - Full View";
    return "Workout Analytics - Full View";
  };

  const getFullscreenIcon = () => {
    if (fullScreenChart === 'hr') return <MonitorHeart />;
    if (fullScreenChart === 'cadence') return <DirectionsRun />;
    return <TrendingUp />;
  };

  if (hrValues.length === 0 && cadenceValues.length === 0) {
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
          📊 No detailed data available for this workout
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Try selecting a different workout date
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
{/* Enhanced Header matching PerformanceTrends - Gradient version with dark mode support */}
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
Detailed Workout Details (HR & Cadence)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Track how your key metrics evolve throughout your training journey
          </Typography>
        </Box>
      </Box>


      {/* Enhanced Metrics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {hrMetrics && (
          <Grid item xs={12} md={6}>
            <MetricCard 
              title="Heart Rate Metrics"
              icon={<Favorite />}
              metrics={hrMetrics}
              color={CHART_COLORS.heartRate.primary}
              chartType="hr"
            />
          </Grid>
        )}
        
        {cadenceMetrics && (
          <Grid item xs={12} md={6}>
            <MetricCard 
              title="Cadence Metrics"
              icon={<Speed />}
              metrics={cadenceMetrics}
              color={CHART_COLORS.cadence.primary}
              chartType="cadence"
            />
          </Grid>
        )}
      </Grid>
      
      {/* Enhanced Charts */}
      <Grid container spacing={3}>
        {hrValues.length > 0 && (
          <Grid item xs={12} lg={6}>
            <ChartContainer 
              title="Heart Rate Over Time" 
              icon={<MonitorHeart />}
              chartType="hr"
              metrics={hrMetrics}
            >
              <Box sx={{ height: 350, width: '100%', position: 'relative' }}>
                <Line 
                  options={hrChartOptions} 
                  data={hrChartData} 
                />
              </Box>
            </ChartContainer>
          </Grid>
        )}
        
        {cadenceValues.length > 0 && (
          <Grid item xs={12} lg={6}>
            <ChartContainer 
              title="Cadence Over Time" 
              icon={<DirectionsRun />}
              chartType="cadence"
              metrics={cadenceMetrics}
            >
              <Box sx={{ height: 350, width: '100%', position: 'relative' }}>
                <Line 
                  options={cadenceChartOptions} 
                  data={cadenceChartData} 
                />
              </Box>
            </ChartContainer>
          </Grid>
        )}
      </Grid>

      {/* Enhanced Fullscreen Modal matching PerformanceTrends */}
      <Modal
        open={fullScreenChart !== null}
        onClose={handleCloseFullScreen}
        aria-labelledby="workout-charts-modal"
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
                <Box sx={{ color: fullScreenChart === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary }}>
                  {getFullscreenIcon()}
                </Box>
                <Typography 
                  variant="h6" 
                  component="div" 
                  sx={{ 
                    fontWeight: 600,
                    color: fullScreenChart === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary,
                  }}
                >
                  {getFullscreenTitle()}
                </Typography>
              </Box>
              <Tooltip title="Close" arrow>
                <IconButton
                  sx={{
                    color: fullScreenChart === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: fullScreenChart === 'hr' ? CHART_COLORS.heartRate.primary : CHART_COLORS.cadence.primary,
                      color: 'white',
                      transform: 'scale(1.1)',
                    }
                  }}
                  onClick={handleCloseFullScreen}
                >
                  <Close />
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
            {fullScreenChart === 'hr' && (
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
                    ...hrChartOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={hrChartData} 
                />
              </Box>
            )}
            {fullScreenChart === 'cadence' && (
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
                    ...cadenceChartOptions, 
                    ...fullscreenChartOptions,
                    maintainAspectRatio: false,
                  }} 
                  data={cadenceChartData} 
                />
              </Box>
            )}
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default WorkoutCharts;
