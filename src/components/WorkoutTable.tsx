import React, { useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Collapse,
  Box,
  Typography,
  Chip,
  Tooltip,
  useTheme,
} from '@mui/material';
import { 
  KeyboardArrowDown, 
  KeyboardArrowUp, 
  FitnessCenter,
  Favorite,
  CalendarToday,
  Schedule,
  DirectionsRun,
  MonitorHeart,
  Whatshot,
  PieChart,
} from '@mui/icons-material';
import { ProcessedWorkoutData, WorkoutSummary } from '@/types';
import WorkoutCharts from './WorkoutCharts';

interface WorkoutTableProps {
  workoutData: ProcessedWorkoutData;
  filteredWorkouts: WorkoutSummary[];
}

const WorkoutTable: React.FC<WorkoutTableProps> = ({ workoutData, filteredWorkouts }) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const theme = useTheme();

  const toggleRow = (date: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(date)) {
      newExpanded.delete(date);
    } else {
      newExpanded.add(date);
    }
    setExpandedRows(newExpanded);
  };

  const formatDuration = (duration: string) => {
    if (!duration) return 'N/A';
    return duration.replace('01:', '1:').replace('02:', '2:');
  };

  const getWorkoutTypeColor = (type: string) => {
    if (type.includes('Long')) return 'primary';
    if (type.includes('Light')) return 'secondary';
    return 'default';
  };

  // Gradient backgrounds with alpha transparency
  const headerGradient = `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.secondary.main}20)`;
  const expandedGradient = `linear-gradient(135deg, ${theme.palette.grey[50]}, ${theme.palette.primary.main}08)`;
  const hoverGradient = `linear-gradient(135deg, ${theme.palette.primary.main}08, ${theme.palette.secondary.main}08)`;

  if (filteredWorkouts.length === 0) {
    return (
      <Paper 
        sx={{ 
          p: 4,
          background: headerGradient,
          borderRadius: 3,
          textAlign: 'center',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: theme.shadows[4],
            border: `1px solid ${theme.palette.primary.main}30`,
          }
        }}
      >
        <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
          📊 No workouts match the selected criteria
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer 
      component={Paper} 
      elevation={0}
      sx={{
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: theme.shadows[2],
        }
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow sx={{ 
            background: headerGradient,
            backdropFilter: 'blur(10px)',
            transition: 'all 0.3s ease',
          }}>
            <TableCell sx={{ width: 60, borderTopLeftRadius: 3 }} />
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <CalendarToday sx={{ fontSize: 18, color: 'primary.main' }} />
                <span>Date</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <Schedule sx={{ fontSize: 18, color: 'primary.main' }} />
                <span>Duration</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <DirectionsRun sx={{ fontSize: 18, color: 'primary.main' }} />
                <span>Distance (km)</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <MonitorHeart sx={{ fontSize: 18, color: 'error.main' }} />
                <span>Avg HR</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <MonitorHeart sx={{ fontSize: 18, color: 'error.dark' }} />
                <span>Max HR</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <DirectionsRun sx={{ fontSize: 18, color: 'secondary.main' }} />
                <span>Avg Cadence</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <Whatshot sx={{ fontSize: 18, color: 'warning.main' }} />
                <span>Calories</span>
              </Box>
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <PieChart sx={{ fontSize: 18, color: 'info.main' }} />
                <span>Zone 2 %</span>
              </Box>
            </TableCell>
            <TableCell sx={{ borderTopRightRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
                <FitnessCenter sx={{ fontSize: 18, color: 'success.main' }} />
                <span>Type</span>
              </Box>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredWorkouts.map((workout) => (
            <React.Fragment key={workout.Date}>
              <TableRow 
                hover 
                sx={{ 
                  transition: 'all 0.3s ease',
                  background: expandedRows.has(workout.Date) ? hoverGradient : 'transparent',
                  '&:hover': {
                    background: hoverGradient,
                    boxShadow: theme.shadows[1],
                    borderLeft: `3px solid ${theme.palette.primary.main}`,
                    borderRight: `1px solid ${theme.palette.primary.main}20`,
                    transform: 'translateX(2px)',
                  }
                }}
              >
                <TableCell>
                  <Tooltip title={expandedRows.has(workout.Date) ? "Collapse details" : "Expand details"}>
                    <IconButton
                      aria-label="expand row"
                      size="small"
                      onClick={() => toggleRow(workout.Date)}
                      sx={{
                        transition: 'all 0.3s ease',
                        background: 'transparent',
                        '&:hover': {
                          background: theme.palette.primary.main,
                          color: 'white',
                          transform: 'scale(1.1)',
                          boxShadow: theme.shadows[2],
                        }
                      }}
                    >
                      {expandedRows.has(workout.Date) ? (
                        <KeyboardArrowUp />
                      ) : (
                        <KeyboardArrowDown />
                      )}
                    </IconButton>
                  </Tooltip>
                </TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{workout.Date}</TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  {formatDuration(workout.Duration)}
                </TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'primary.main' }}>
                  {workout.Distance.toFixed(2)}
                </TableCell>
                <TableCell
                    sx={{ fontWeight: 500, color: 'error.main' }}>
                      {workout['Avg HR']}
                </TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'error.dark' }}>
                  {workout['Max HR']}
                </TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'secondary.main' }}>
                  {workout['Avg cadence']}
                </TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'warning.dark' }}>
                  {workout.Calories}
                </TableCell>
                <TableCell sx={{ fontWeight: 500, color: 'info.main' }}>
                  {workout['Zone 2 %']}
                </TableCell>
                <TableCell>
                  <Tooltip title={`Workout type: ${workout['Workout Type']}`}>
                    <Chip 
                      label={workout['Workout Type']} 
                      size="small" 
                      color={getWorkoutTypeColor(workout['Workout Type'])}
                      icon={<FitnessCenter />}
                      sx={{
                        borderRadius: 3,
                        fontWeight: 600,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: theme.shadows[2],
                        }
                      }}
                    />
                  </Tooltip>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
                  <Collapse in={expandedRows.has(workout.Date)} timeout="auto" unmountOnExit>
                    <Box 
                      sx={{ 
                        margin: 1, 
                        py: 3,
                        px: 2,
                        background: expandedGradient,
                        borderRadius: 3,
                        border: `1px solid ${theme.palette.primary.main}20`,
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <WorkoutCharts 
                        workout={workout} 
                        hrData={workoutData.hrData} 
                        cadenceData={workoutData.cadenceData} 
                      />
                    </Box>
                  </Collapse>
                </TableCell>
              </TableRow>
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default WorkoutTable;
