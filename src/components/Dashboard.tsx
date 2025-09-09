import React, { useState, useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Divider,
  Tabs,
  Tab,
} from '@mui/material';
import { ProcessedWorkoutData, WorkoutSummary } from '@/types';
import DateRangeFilter from './DateRangeFilter';
import WorkoutTable from './WorkoutTable';
import StatsOverview from './StatsOverview';
import PerformanceTrends from './PerformanceTrends';
import CorrelationAnalysis from './CorrelationAnalysis';
import TrainingLoad from './TrainingLoad';
import Insights from './Insights';

interface DashboardProps {
  workoutData: ProcessedWorkoutData;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const Dashboard: React.FC<DashboardProps> = ({ workoutData }) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Filter workouts based on date range
  const filteredWorkouts = useMemo(() => {
    if (!dateRange[0] || !dateRange[1]) return workoutData.summaries;
    
    return workoutData.summaries.filter((workout) => {
      try {
        const [day, month, year] = workout.Date.split('/');
        const workoutDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        return workoutDate >= dateRange[0]! && workoutDate <= dateRange[1]!;
      } catch (error) {
        console.error('Error filtering workout:', workout.Date, error);
        return false;
      }
    });
  }, [workoutData.summaries, dateRange]);

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
         Zone 2 Workout Analytics Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
	Heart Rate and Cadence Detailed Analyses          
        </Typography>
        <DateRangeFilter 
          dateRange={dateRange} 
          onDateRangeChange={setDateRange} 
        />
      </Paper>

      <StatsOverview workouts={filteredWorkouts} />

      <Paper sx={{ mt: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="dashboard tabs">
          <Tab label="Performance Trends" />
          <Tab label="Correlation Analysis" />
          <Tab label="Training Load" />
          <Tab label="Insights" />
          <Tab label="Workout History" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <PerformanceTrends workouts={filteredWorkouts} />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <CorrelationAnalysis workouts={filteredWorkouts} />
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <TrainingLoad workouts={filteredWorkouts} />
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Insights workouts={filteredWorkouts} />
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Workout History
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {filteredWorkouts.length} workouts found
              </Typography>
              <Divider sx={{ my: 2 }} />
              <WorkoutTable 
                workoutData={workoutData} 
                filteredWorkouts={filteredWorkouts} 
              />
            </CardContent>
          </Card>
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default Dashboard;
