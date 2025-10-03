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
  useTheme,
  AppBar,
  Toolbar,
  alpha,
  IconButton,
  Tooltip,
  Collapse, // Add this import
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  TrendingUp,
  Analytics,
  FitnessCenter,
  Insights as InsightsIcon,
  History,
  FilterList,
  ExpandLess, // Add this import for collapse icon
} from '@mui/icons-material';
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
  const [filterExpanded, setFilterExpanded] = useState(true); // Add state for filter visibility
  const theme = useTheme();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Toggle filter visibility
  const toggleFilter = () => {
    setFilterExpanded(!filterExpanded);
  };

  // Enhanced tab styling matching PerformanceTrends
  const tabStyles = {
    minHeight: 48,
    fontWeight: 600,
    textTransform: 'none',
    fontSize: '0.875rem',
    transition: 'all 0.3s ease',
    '&.Mui-selected': {
      color: theme.palette.primary.main,
      background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}15)`,
    },
    '&:hover': {
      background: `linear-gradient(135deg, ${theme.palette.primary.main}08, ${theme.palette.secondary.main}08)`,
      transform: 'translateY(-1px)',
    }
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
      {/* Enhanced Header matching PerformanceTrends */}
      <Paper 
        sx={{ 
          p: 4, 
          mb: 3,
          background: `linear-gradient(135deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}10)`,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': {
            boxShadow: theme.shadows[8],
            border: `1px solid ${theme.palette.primary.main}30`,
            transform: 'translateY(-2px)',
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
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <DashboardIcon sx={{ color: 'primary.main', fontSize: 40 }} />
            <Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700,
                  background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${theme.palette.primary.main})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mb: 0.5,
                }}
              >
                Zone 2 Workout Analytics Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                Heart Rate and Cadence Detailed Analyses
              </Typography>
            </Box>
          </Box>
          <Tooltip title={filterExpanded ? "Hide filters" : "Show filters"} arrow>
            <IconButton
              onClick={toggleFilter} // Add onClick handler
              sx={{
                background: `${theme.palette.primary.main}15`,
                color: theme.palette.primary.main,
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: theme.palette.primary.main,
                  color: 'white',
                  transform: 'scale(1.1)',
                }
              }}
            >
              {filterExpanded ? <ExpandLess /> : <FilterList />} {/* Change icon based on state */}
            </IconButton>
          </Tooltip>
        </Box>
        
        {/* Wrap DateRangeFilter in Collapse component */}
        <Collapse in={filterExpanded} timeout="auto">
          <DateRangeFilter 
            dateRange={dateRange} 
            onDateRangeChange={setDateRange} 
          />
        </Collapse>
      </Paper>

      <StatsOverview workouts={filteredWorkouts} />

      {/* Enhanced Tabs Container */}
      <Paper 
        sx={{ 
          mt: 3,
          background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}05)`,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: theme.shadows[8],
            border: `1px solid ${theme.palette.primary.main}30`,
          }
        }}
      >
        <AppBar 
          position="static" 
          elevation={0}
          sx={{
            background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}15)`,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            aria-label="dashboard tabs"
            sx={{
              '& .MuiTabs-indicator': {
                backgroundColor: theme.palette.primary.main,
                height: 3,
                borderRadius: '3px 3px 0 0',
              }
            }}
          >
            <Tab 
              icon={<TrendingUp />} 
              iconPosition="start"
              label="Performance Trends" 
              sx={tabStyles}
            />
            <Tab 
              icon={<Analytics />} 
              iconPosition="start"
              label="Correlation Analysis" 
              sx={tabStyles}
            />
            <Tab 
              icon={<FitnessCenter />} 
              iconPosition="start"
              label="Training Load" 
              sx={tabStyles}
            />
            <Tab 
              icon={<InsightsIcon />} 
              iconPosition="start"
              label="Insights" 
              sx={tabStyles}
            />
            <Tab 
              icon={<History />} 
              iconPosition="start"
              label="Workout History" 
              sx={tabStyles}
            />
          </Tabs>
        </AppBar>

        <Box sx={{ p: 0 }}>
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
            <Card
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  border: `1px solid ${theme.palette.primary.main}30`,
                }
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <History sx={{ color: 'primary.main', fontSize: 28 }} />
                  <Box>
                    <Typography 
                      variant="h5" 
                      sx={{ 
                        fontWeight: 700,
                        color: 'text.primary',
                      }}
                    >
                      Workout History
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {filteredWorkouts.length} workouts found in selected period
                    </Typography>
                  </Box>
                </Box>
                <Divider 
                  sx={{ 
                    my: 2, 
                    background: `linear-gradient(90deg, transparent, ${theme.palette.primary.main}30, transparent)` 
                  }} 
                />
                <WorkoutTable 
                  workoutData={workoutData} 
                  filteredWorkouts={filteredWorkouts} 
                />
              </CardContent>
            </Card>
          </TabPanel>
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard;
