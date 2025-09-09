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
} from '@mui/material';
import { 
  KeyboardArrowDown, 
  KeyboardArrowUp, 
  FitnessCenter,
  Favorite
} from '@mui/icons-material';
import { ProcessedWorkoutData, WorkoutSummary } from '@/types';
import WorkoutCharts from './WorkoutCharts';

interface WorkoutTableProps {
  workoutData: ProcessedWorkoutData;
  filteredWorkouts: WorkoutSummary[];
}

const WorkoutTable: React.FC<WorkoutTableProps> = ({ workoutData, filteredWorkouts }) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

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

  if (filteredWorkouts.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" align="center" color="text.secondary">
          No workouts match the selected criteria
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} elevation={0}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: 'grey.100' }}>
            <TableCell sx={{ width: 50 }} />
            <TableCell><strong>Date</strong></TableCell>
            <TableCell><strong>Duration</strong></TableCell>
            <TableCell><strong>Distance (km)</strong></TableCell>
            <TableCell><strong>Avg HR</strong></TableCell>
            <TableCell><strong>Max HR</strong></TableCell>
            <TableCell><strong>Avg Cadence</strong></TableCell>
            <TableCell><strong>Calories</strong></TableCell>
            <TableCell><strong>Zone 2 %</strong></TableCell>
            <TableCell><strong>Type</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredWorkouts.map((workout) => (
            <React.Fragment key={workout.Date}>
              <TableRow hover>
                <TableCell>
                  <IconButton
                    aria-label="expand row"
                    size="small"
                    onClick={() => toggleRow(workout.Date)}
                  >
                    {expandedRows.has(workout.Date) ? (
                      <KeyboardArrowUp />
                    ) : (
                      <KeyboardArrowDown />
                    )}
                  </IconButton>
                </TableCell>
                <TableCell>{workout.Date}</TableCell>
                <TableCell>{formatDuration(workout.Duration)}</TableCell>
                <TableCell>{workout.Distance.toFixed(2)}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Favorite sx={{ color: 'error.main', fontSize: 16, mr: 0.5 }} />
                    {workout['Avg HR']}
                  </Box>
                </TableCell>
                <TableCell>{workout['Max HR']}</TableCell>
                <TableCell>{workout['Avg cadence']}</TableCell>
                <TableCell>{workout.Calories}</TableCell>
                <TableCell>{workout['Zone 2 %']}</TableCell>
                <TableCell>
                  <Chip 
                    label={workout['Workout Type']} 
                    size="small" 
                    color={getWorkoutTypeColor(workout['Workout Type'])}
                    icon={<FitnessCenter />}
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
                  <Collapse in={expandedRows.has(workout.Date)} timeout="auto" unmountOnExit>
                    <Box sx={{ margin: 1, py: 2 }}>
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
