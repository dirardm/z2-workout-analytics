import React, { useState } from 'react';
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
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';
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

// Chart colors
const chartColors: Record<string, string> = {
  hrCadence: 'rgb(239, 83, 80)',
  durationCalories: 'rgb(66, 133, 244)',
  speedDistance: 'rgb(102, 187, 106)',
};

// Fullscreen modal reusable component
interface FullscreenChartModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  chartType: 'hrCadence' | 'durationCalories' | 'speedDistance';
  chartData: any;
  xLabel: string;
  yLabel: string;
}

const FullscreenChartModal: React.FC<FullscreenChartModalProps> = ({
  open,
  onClose,
  title,
  chartType,
  chartData,
  xLabel,
  yLabel
}) => {
  const fullscreenScatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { font: { size: 16 } }
      },
      tooltip: { mode: 'index' as const, intersect: false }
    },
    scales: {
      x: {
        title: { display: true, text: xLabel, font: { size: 14 } },
        ticks: { font: { size: 12 } },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: yLabel, font: { size: 14 } },
        ticks: { font: { size: 12 } },
      },
    },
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
          <Scatter options={fullscreenScatterOptions} data={chartData} />
        </Box>
      </Box>
    </Modal>
  );
};

interface CorrelationAnalysisProps {
  workouts: WorkoutSummary[];
}

const CorrelationAnalysis: React.FC<CorrelationAnalysisProps> = ({ workouts }) => {
  const [fullscreenChart, setFullscreenChart] = useState<string | null>(null);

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

  // Prepare data
  const hrCadenceData = workouts.map(w => ({ x: w['Avg cadence'], y: w['Avg HR'] }));
  const durationCaloriesData = workouts.map(w => {
    const parts = w.Duration.split(':').map(Number);
    let minutes = 0;
    if (parts.length === 2) minutes = parts[0] + parts[1] / 60;
    if (parts.length === 3) minutes = parts[0]*60 + parts[1] + parts[2]/60;
    return { x: minutes, y: w.Calories };
  });
  const speedDistanceData = workouts.map(w => ({ x: w['Avg speed'], y: w.Distance }));

  // Chart datasets with color consistency
  const hrCadenceChartData = {
    datasets: [
      {
        label: 'HR vs Cadence',
        data: hrCadenceData,
        backgroundColor: chartColors.hrCadence.replace('rgb', 'rgba').replace(')', ', 0.5)'),
        borderColor: chartColors.hrCadence,
        borderWidth: 1,
      },
    ],
  };
  const durationCaloriesChartData = {
    datasets: [
      {
        label: 'Duration vs Calories',
        data: durationCaloriesData,
        backgroundColor: chartColors.durationCalories.replace('rgb', 'rgba').replace(')', ', 0.5)'),
        borderColor: chartColors.durationCalories,
        borderWidth: 1,
      },
    ],
  };
  const speedDistanceChartData = {
    datasets: [
      {
        label: 'Speed vs Distance',
        data: speedDistanceData,
        backgroundColor: chartColors.speedDistance.replace('rgb', 'rgba').replace(')', ', 0.5)'),
        borderColor: chartColors.speedDistance,
        borderWidth: 1,
      },
    ],
  };

  // Small chart options
  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: { y: { beginAtZero: true } },
  };

  // Correlation calculation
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

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Correlation Analysis</Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Explore relationships between different metrics in your training
      </Typography>

      <Grid container spacing={3}>
        {/* Small charts */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, position: 'relative', '&:hover': { boxShadow: 6 } }}>
            <IconButton
              onClick={()=>handleOpenFullscreen('hrCadence')}
              sx={{ position:'absolute', top:8, right:8, zIndex:1 }}
              size="small"
            ><FullscreenIcon/></IconButton>
            <Typography variant="h6" gutterBottom>Heart Rate vs Cadence</Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Correlation: {hrCadenceCorr.toFixed(2)}
            </Typography>
            <Box sx={{ height: 300 }}>
              <Scatter data={hrCadenceChartData} options={scatterOptions}/>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, position: 'relative', '&:hover': { boxShadow: 6 } }}>
            <IconButton
              onClick={()=>handleOpenFullscreen('durationCalories')}
              sx={{ position:'absolute', top:8, right:8, zIndex:1 }}
              size="small"
            ><FullscreenIcon/></IconButton>
            <Typography variant="h6" gutterBottom>Duration vs Calories</Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Correlation: {durationCaloriesCorr.toFixed(2)}
            </Typography>
            <Box sx={{ height: 300 }}>
              <Scatter data={durationCaloriesChartData} options={scatterOptions}/>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, position: 'relative', '&:hover': { boxShadow: 6 } }}>
            <IconButton
              onClick={()=>handleOpenFullscreen('speedDistance')}
              sx={{ position:'absolute', top:8, right:8, zIndex:1 }}
              size="small"
            ><FullscreenIcon/></IconButton>
            <Typography variant="h6" gutterBottom>Speed vs Distance</Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Correlation: {speedDistanceCorr.toFixed(2)}
            </Typography>
            <Box sx={{ height: 300 }}>
              <Scatter data={speedDistanceChartData} options={scatterOptions}/>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height:'100%', '&:hover': { boxShadow: 6 } }}>
            <Typography variant="h6" gutterBottom>Correlation Interpretation</Typography>
            <Typography variant="body2" paragraph>
              <strong>Heart Rate vs Cadence:</strong> Positive correlation indicates higher cadence increases heart rate.
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Duration vs Calories:</strong> Longer workouts burn more calories, positive correlation.
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Speed vs Distance:</strong> Faster workouts cover more distance, positive correlation.
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Fullscreen modals */}
      <FullscreenChartModal
        open={fullscreenChart==='hrCadence'}
        onClose={handleCloseFullscreen}
        title="Heart Rate vs Cadence - Full View"
        chartType="hrCadence"
        chartData={hrCadenceChartData}
        xLabel="Cadence (rpm)"
        yLabel="Heart Rate (bpm)"
      />
      <FullscreenChartModal
        open={fullscreenChart==='durationCalories'}
        onClose={handleCloseFullscreen}
        title="Duration vs Calories - Full View"
        chartType="durationCalories"
        chartData={durationCaloriesChartData}
        xLabel="Duration (minutes)"
        yLabel="Calories"
      />
      <FullscreenChartModal
        open={fullscreenChart==='speedDistance'}
        onClose={handleCloseFullscreen}
        title="Speed vs Distance - Full View"
        chartType="speedDistance"
        chartData={speedDistanceChartData}
        xLabel="Speed (km/h)"
        yLabel="Distance (km)"
      />
    </Box>
  );
};

export default CorrelationAnalysis;
