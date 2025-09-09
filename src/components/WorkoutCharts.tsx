import React, { useState, useMemo, useEffect } from 'react';
import { format, parse } from 'date-fns';
import { Box, Button, Modal, Typography, Grid, Paper } from '@mui/material';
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
import { WorkoutSummary, TimeSeriesData } from '@/types';
import { Fullscreen, FullscreenExit } from '@mui/icons-material';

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

const WorkoutCharts: React.FC<WorkoutChartsProps> = ({
  workout,
  hrData,
  cadenceData,
}) => {
  const [fullScreenChart, setFullScreenChart] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');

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

  // Prepare HR chart data
  const hrChartData = {
    labels: hrValues.map(d => d.time),
    datasets: [
      {
        label: 'Heart Rate (bpm)',
        data: hrValues.map(d => d.value),
        borderColor: 'rgb(239, 83, 80)',
        backgroundColor: 'rgba(239, 83, 80, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(239, 83, 80)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(239, 83, 80)',
      },
    ],
  };

  // Prepare cadence chart data
  const cadenceChartData = {
    labels: cadenceValues.map(d => d.time),
    datasets: [
      {
        label: 'Cadence (rpm)',
        data: cadenceValues.map(d => d.value),
        borderColor: 'rgb(66, 133, 244)',
        backgroundColor: 'rgba(66, 133, 244, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(66, 133, 244)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(66, 133, 244)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: '',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          drawBorder: false,
        },
      },
      x: {
        grid: {
          display: false,
        },
        title: {
          display: true,
          text: 'Time (minutes)',
        },
      },
    },
  };

  const handleFullScreen = (chartType: string) => {
    setFullScreenChart(chartType);
  };

  const handleCloseFullScreen = () => {
    setFullScreenChart(null);
  };

  if (hrValues.length === 0 && cadenceValues.length === 0) {
    return (
      <Paper sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary" align="center">
          No detailed data available for this workout
        </Typography>
        <Typography variant="caption" component="div" sx={{ mt: 2, whiteSpace: 'pre-wrap', fontSize: '0.7rem' }}>
          Debug Info:
          {debugInfo}
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Detailed Metrics for {workout.Date}
      </Typography>
      
      <Grid container spacing={3}>
        {hrValues.length > 0 && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2, position: 'relative' }}>
              <Typography variant="subtitle1" gutterBottom>
                Heart Rate
              </Typography>
              <Box sx={{ height: 300 }}>
                <Line options={chartOptions} data={hrChartData} />
              </Box>
              <Button 
                onClick={() => handleFullScreen('hr')}
                startIcon={<Fullscreen />}
                size="small"
                sx={{ mt: 1 }}
              >
                Expand
              </Button>
            </Paper>
          </Grid>
        )}
        
        {cadenceValues.length > 0 && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2, position: 'relative' }}>
              <Typography variant="subtitle1" gutterBottom>
                Cadence
              </Typography>
              <Box sx={{ height: 300 }}>
                <Line options={chartOptions} data={cadenceChartData} />
              </Box>
              <Button 
                onClick={() => handleFullScreen('cadence')}
                startIcon={<Fullscreen />}
                size="small"
                sx={{ mt: 1 }}
              >
                Expand
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>

      <Modal
        open={fullScreenChart !== null}
        onClose={handleCloseFullScreen}
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}
      >
        <Paper sx={{ 
          width: '90%', 
          height: '80%', 
          p: 3,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5">
              {fullScreenChart === 'hr' ? 'Heart Rate' : 'Cadence'} - {workout.Date}
            </Typography>
            <Button 
              onClick={handleCloseFullScreen}
              startIcon={<FullscreenExit />}
            >
              Close
            </Button>
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            {fullScreenChart === 'hr' && (
              <Line 
                options={{ ...chartOptions, maintainAspectRatio: false }} 
                data={hrChartData} 
              />
            )}
            {fullScreenChart === 'cadence' && (
              <Line 
                options={{ ...chartOptions, maintainAspectRatio: false }} 
                data={cadenceChartData} 
              />
            )}
          </Box>
        </Paper>
      </Modal>
    </Box>
  );
};

export default WorkoutCharts;
