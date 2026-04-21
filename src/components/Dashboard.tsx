import React, { useState, useMemo, useRef } from 'react';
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
  Collapse,
  IconButton,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  CircularProgress,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  TrendingUp,
  Analytics,
  FitnessCenter,
  Insights as InsightsIcon,
  History,
  FilterList,
  ExpandLess,
  UploadFile,
  PictureAsPdf,
  Tune,
} from '@mui/icons-material';
import type { ProcessedWorkoutData, WorkoutSummary, HRZones, WorkoutTypeFilter } from '@/types';
import { DEFAULT_HR_ZONES } from '@/types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { exportToPDF } from '../utils/exportUtils';
import { mocha } from '../theme';
import DateRangeFilter from './DateRangeFilter';
import WorkoutTable from './WorkoutTable';
import StatsOverview from './StatsOverview';
import PerformanceTrends from './PerformanceTrends';
import CorrelationAnalysis from './CorrelationAnalysis';
import TrainingLoad from './TrainingLoad';
import Insights from './Insights';

interface DashboardProps {
  workoutData: ProcessedWorkoutData;
  onReset: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index, ...other }: TabPanelProps) {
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

const parseDurationToMinutes = (duration: string): number => {
  const parts = duration.split(':');
  if (parts.length === 3) return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  if (parts.length === 2) return parseInt(parts[0]);
  return 0;
};

const ZONE_LABELS = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] as const;
const ZONE_KEYS = ['z1', 'z2', 'z3', 'z4', 'z5'] as const;
const ZONE_COLORS = [mocha.blue, mocha.green, mocha.yellow, mocha.peach, mocha.red];

const Dashboard: React.FC<DashboardProps> = ({ workoutData, onReset }) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [tabValue, setTabValue] = useState(0);
  const [filterExpanded, setFilterExpanded] = useState(true);
  const [workoutTypeFilter, setWorkoutTypeFilter] = useState<WorkoutTypeFilter>('all');
  const [hrZones, setHRZones] = useLocalStorage<HRZones>('z2-analyzer-hr-zones', DEFAULT_HR_ZONES);
  const [zonesExpanded, setZonesExpanded] = useLocalStorage<boolean>('z2-analyzer-zones-expanded', false);
  const [exporting, setExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  const filteredWorkouts = useMemo((): WorkoutSummary[] => {
    let workouts = workoutData.summaries;

    if (dateRange[0] && dateRange[1]) {
      workouts = workouts.filter((workout) => {
        try {
          const [day, month, year] = workout.Date.split('/');
          const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          return d >= dateRange[0]! && d <= dateRange[1]!;
        } catch {
          return false;
        }
      });
    }

    if (workoutTypeFilter === '75min') {
      workouts = workouts.filter(w => parseDurationToMinutes(w.Duration) < 90);
    } else if (workoutTypeFilter === '120min') {
      workouts = workouts.filter(w => parseDurationToMinutes(w.Duration) >= 90);
    }

    return workouts;
  }, [workoutData.summaries, dateRange, workoutTypeFilter]);

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      await exportToPDF(dashboardRef.current);
    } finally {
      setExporting(false);
    }
  };

  const updateZone = (key: typeof ZONE_KEYS[number], field: 'min' | 'max', raw: string) => {
    const val = parseInt(raw, 10);
    if (isNaN(val)) return;
    setHRZones(prev => ({ ...prev, [key]: { ...prev[key], [field]: val } }));
  };

  const tabStyles = {
    minHeight: 48,
    fontWeight: 600,
    textTransform: 'none' as const,
    fontSize: '0.875rem',
    transition: 'all 0.3s ease',
    '&.Mui-selected': {
      color: theme.palette.primary.main,
      background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}15)`,
    },
    '&:hover': {
      background: `linear-gradient(135deg, ${theme.palette.primary.main}08, ${theme.palette.secondary.main}08)`,
      transform: 'translateY(-1px)',
    },
  };

  return (
    <Box ref={dashboardRef}>
      {/* Header */}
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
          },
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
                Z2 Analyzer
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                Heart Rate and Cadence Detailed Analyses
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Export PDF" arrow>
              <span>
                <IconButton
                  onClick={handleExportPDF}
                  disabled={exporting}
                  sx={{
                    background: `${mocha.peach}15`,
                    color: mocha.peach,
                    transition: 'all 0.3s ease',
                    '&:hover': { background: mocha.peach, color: mocha.base, transform: 'scale(1.1)' },
                  }}
                >
                  {exporting ? <CircularProgress size={18} sx={{ color: 'inherit' }} /> : <PictureAsPdf />}
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="HR zone config" arrow>
              <IconButton
                onClick={() => setZonesExpanded(!zonesExpanded)}
                sx={{
                  background: zonesExpanded ? `${theme.palette.primary.main}25` : `${theme.palette.primary.main}15`,
                  color: theme.palette.primary.main,
                  transition: 'all 0.3s ease',
                  '&:hover': { background: theme.palette.primary.main, color: 'white', transform: 'scale(1.1)' },
                }}
              >
                <Tune />
              </IconButton>
            </Tooltip>
            <Tooltip title="Load new data" arrow>
              <IconButton
                onClick={onReset}
                sx={{
                  background: `${theme.palette.primary.main}15`,
                  color: theme.palette.primary.main,
                  transition: 'all 0.3s ease',
                  '&:hover': { background: theme.palette.primary.main, color: 'white', transform: 'scale(1.1)' },
                }}
              >
                <UploadFile />
              </IconButton>
            </Tooltip>
            <Tooltip title={filterExpanded ? 'Hide filters' : 'Show filters'} arrow>
              <IconButton
                onClick={() => setFilterExpanded(!filterExpanded)}
                sx={{
                  background: `${theme.palette.primary.main}15`,
                  color: theme.palette.primary.main,
                  transition: 'all 0.3s ease',
                  '&:hover': { background: theme.palette.primary.main, color: 'white', transform: 'scale(1.1)' },
                }}
              >
                {filterExpanded ? <ExpandLess /> : <FilterList />}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Collapse in={filterExpanded} timeout="auto">
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 2, mb: 2 }}>
            <Box sx={{ flex: 1, minWidth: 280 }}>
              <DateRangeFilter dateRange={dateRange} onDateRangeChange={setDateRange} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, mb: 0.75, display: 'block' }}>
                Workout type
              </Typography>
              <ToggleButtonGroup
                value={workoutTypeFilter}
                exclusive
                onChange={(_e, v) => { if (v !== null) setWorkoutTypeFilter(v as WorkoutTypeFilter); }}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    px: 2,
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    borderColor: mocha.surface0,
                    color: mocha.subtext1,
                    '&.Mui-selected': {
                      background: `${mocha.mauve}20`,
                      color: mocha.mauve,
                      borderColor: `${mocha.mauve}60`,
                    },
                  },
                }}
              >
                <ToggleButton value="all">All</ToggleButton>
                <ToggleButton value="75min">≤75 min</ToggleButton>
                <ToggleButton value="120min">≥90 min</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        </Collapse>

        {/* HR Zones Config */}
        <Collapse in={zonesExpanded} timeout="auto">
          <Divider sx={{ my: 2, borderColor: mocha.surface0 }} />
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tune sx={{ fontSize: 16 }} /> HR Zone Boundaries
          </Typography>
          <Grid container spacing={1.5}>
            {ZONE_KEYS.map((key, i) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={key}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: `1px solid ${ZONE_COLORS[i]}30`,
                    background: `${ZONE_COLORS[i]}08`,
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: ZONE_COLORS[i], mb: 1, display: 'block' }}>
                    {ZONE_LABELS[i]}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TextField
                      size="small"
                      type="number"
                      label="Min"
                      value={hrZones[key].min}
                      onChange={e => updateZone(key, 'min', e.target.value)}
                      sx={{ width: 72 }}
                      slotProps={{ htmlInput: { min: 0, max: 300 } }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>–</Typography>
                    <TextField
                      size="small"
                      type="number"
                      label="Max"
                      value={hrZones[key].max}
                      onChange={e => updateZone(key, 'max', e.target.value)}
                      sx={{ width: 72 }}
                      slotProps={{ htmlInput: { min: 0, max: 300 } }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>bpm</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Collapse>
      </Paper>

      <StatsOverview workouts={filteredWorkouts} />

      {/* Tabs */}
      <Paper
        sx={{
          mt: 3,
          background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}05)`,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': { boxShadow: theme.shadows[8], border: `1px solid ${theme.palette.primary.main}30` },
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
            onChange={(_e, v: number) => setTabValue(v)}
            aria-label="dashboard tabs"
            sx={{
              '& .MuiTabs-indicator': {
                backgroundColor: theme.palette.primary.main,
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
            }}
          >
            <Tab icon={<TrendingUp />}     iconPosition="start" label="Performance Trends"  sx={tabStyles} />
            <Tab icon={<Analytics />}      iconPosition="start" label="Correlation Analysis" sx={tabStyles} />
            <Tab icon={<FitnessCenter />}  iconPosition="start" label="Training Load"        sx={tabStyles} />
            <Tab icon={<InsightsIcon />}   iconPosition="start" label="Insights"             sx={tabStyles} />
            <Tab icon={<History />}        iconPosition="start" label="Workout History"      sx={tabStyles} />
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
            <Insights workouts={filteredWorkouts} hrZones={hrZones} />
          </TabPanel>
          <TabPanel value={tabValue} index={4}>
            <Card
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}08)`,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': { border: `1px solid ${theme.palette.primary.main}30` },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <History sx={{ color: 'primary.main', fontSize: 28 }} />
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Workout History
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {filteredWorkouts.length} workouts found in selected period
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ my: 2, background: `linear-gradient(90deg, transparent, ${theme.palette.primary.main}30, transparent)` }} />
                <WorkoutTable workoutData={workoutData} filteredWorkouts={filteredWorkouts} />
              </CardContent>
            </Card>
          </TabPanel>
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard;
