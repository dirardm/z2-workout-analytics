import React from 'react';
import { Paper, Typography, Box, Card, CardContent, Chip, Grid } from '@mui/material';
import { TrendingUp, TrendingDown, Info } from '@mui/icons-material';
import { WorkoutSummary } from '@/types';
import { calculatePerformanceMetrics, generateInsights } from '../utils/csvParser';

interface InsightsProps {
  workouts: WorkoutSummary[];
}

const Insights: React.FC<InsightsProps> = ({ workouts }) => {
  if (workouts.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" align="center" color="text.secondary">
          No workout data available for the selected period
        </Typography>
      </Paper>
    );
  }

  const metrics = calculatePerformanceMetrics(workouts);
  const insights = generateInsights(workouts, metrics);

  if (insights.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" align="center" color="text.secondary">
          Not enough data to generate insights. Continue tracking your workouts.
        </Typography>
      </Paper>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'positive': return <TrendingUp color="success" />;
      case 'negative': return <TrendingDown color="error" />;
      default: return <Info color="info" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'positive': return 'success';
      case 'negative': return 'error';
      default: return 'info';
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Personalized Insights
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        AI-powered analysis of your training patterns and performance
      </Typography>
      
      <Grid container spacing={3}>
        {insights.map((insight, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {getIcon(insight.type)}
                  <Typography variant="h6" sx={{ ml: 1 }}>
                    {insight.title}
                  </Typography>
                </Box>
                
                <Typography variant="body2" paragraph>
                  {insight.description}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Chip 
                    label={`${insight.value}${insight.unit}`} 
                    color={getColor(insight.type)}
                    variant="outlined"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
        
        <Grid item xs={12}>
          <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Training Recommendations
            </Typography>
            <Typography variant="body2" paragraph>
              Based on your training data, here are some general recommendations:
            </Typography>
            <ul>
              <li><Typography variant="body2">Aim for 3-5 Zone 2 workouts per week for optimal aerobic development</Typography></li>
              <li><Typography variant="body2">Maintain a cadence of 170-180 steps per minute for running efficiency</Typography></li>
              <li><Typography variant="body2">Include variety in your workouts to prevent adaptation plateaus</Typography></li>
              <li><Typography variant="body2">Ensure proper recovery with adequate sleep and nutrition</Typography></li>
              <li><Typography variant="body2">Consider periodizing your training with focused blocks every 4-6 weeks</Typography></li>
            </ul>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Insights;
