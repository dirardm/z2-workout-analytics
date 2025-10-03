import React from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  Chip, 
  Grid,
  useTheme,
  alpha,
  IconButton,
  Tooltip
} from '@mui/material';
import { 
  TrendingUp, 
  TrendingDown, 
  Info, 
  Lightbulb,
  Recommend,
  Psychology
} from '@mui/icons-material';
import { WorkoutSummary } from '@/types';
import { calculatePerformanceMetrics, generateInsights } from '../utils/csvParser';

interface InsightsProps {
  workouts: WorkoutSummary[];
}

const Insights: React.FC<InsightsProps> = ({ workouts }) => {
  const theme = useTheme();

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
          💡 No workout data available for the selected period
        </Typography>
      </Paper>
    );
  }

  const metrics = calculatePerformanceMetrics(workouts);
  const insights = generateInsights(workouts, metrics);

  const getIcon = (type: string) => {
    switch (type) {
      case 'positive': return <TrendingUp sx={{ color: theme.palette.success.main }} />;
      case 'negative': return <TrendingDown sx={{ color: theme.palette.error.main }} />;
      default: return <Info sx={{ color: theme.palette.info.main }} />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'positive': return 'success';
      case 'negative': return 'error';
      default: return 'info';
    }
  };

  const getGradient = (type: string) => {
    switch (type) {
      case 'positive': 
        return `linear-gradient(135deg, ${theme.palette.success.main}15, ${theme.palette.success.main}08)`;
      case 'negative': 
        return `linear-gradient(135deg, ${theme.palette.error.main}15, ${theme.palette.error.main}08)`;
      default: 
        return `linear-gradient(135deg, ${theme.palette.info.main}15, ${theme.palette.info.main}08)`;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'positive': return theme.palette.success.main;
      case 'negative': return theme.palette.error.main;
      default: return theme.palette.info.main;
    }
  };

  if (insights.length === 0) {
    return (
      <Paper 
        sx={{ 
          p: 4,
          textAlign: 'center',
          background: `linear-gradient(135deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}10)`,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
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
          📊 Not enough data to generate insights. Continue tracking your workouts.
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Enhanced Header matching PerformanceTrends */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Psychology sx={{ color: 'primary.main', fontSize: 32 }} />
        <Box>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 700,
              color: 'text.primary',
              mb: 0.5,
            }}
          >
            Personalized Insights
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            AI-powered analysis of your training patterns and performance
          </Typography>
        </Box>
      </Box>
      
      <Grid container spacing={3}>
        {insights.map((insight, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card
              sx={{
                background: getGradient(insight.type),
                border: `1px solid ${alpha(getBorderColor(insight.type), 0.3)}`,
                borderRadius: 3,
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8],
                  border: `1px solid ${alpha(getBorderColor(insight.type), 0.5)}`,
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: `linear-gradient(90deg, ${getBorderColor(insight.type)}, ${theme.palette.secondary.main})`,
                  borderRadius: '3px 3px 0 0',
                }
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                  <Box 
                    sx={{ 
                      background: `${getBorderColor(insight.type)}15`,
                      borderRadius: 3,
                      p: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mt: 0.5,
                    }}
                  >
                    {getIcon(insight.type)}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600,
                        color: 'text.primary',
                        mb: 1,
                      }}
                    >
                      {insight.title}
                    </Typography>
                    
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: 'text.secondary',
                        lineHeight: 1.6,
                        mb: 2,
                      }}
                    >
                      {insight.description}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip 
                        label={`${insight.value}${insight.unit}`} 
                        color={getColor(insight.type)}
                        variant="filled"
                        sx={{
                          fontWeight: 600,
                          borderRadius: 3,
                          background: getBorderColor(insight.type),
                          color: 'white',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'scale(1.05)',
                            boxShadow: `0 4px 12px ${alpha(getBorderColor(insight.type), 0.3)}`,
                          }
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
        
        {/* Enhanced Recommendations Section */}
        <Grid item xs={12}>
          <Paper 
            sx={{ 
              p: 4, 
              mt: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}10)`,
              borderRadius: 3,
              border: `1px solid ${theme.palette.divider}`,
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden',
              '&:hover': {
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Recommend sx={{ color: 'primary.main', fontSize: 28 }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 700,
                  color: 'text.primary',
                }}
              >
                Training Recommendations
              </Typography>
            </Box>
            
            <Typography 
              variant="body2" 
              sx={{ 
                color: 'text.secondary',
                mb: 3,
                fontWeight: 500,
              }}
            >
              Based on your training data, here are some general recommendations:
            </Typography>
            
            <Grid container spacing={2}>
              {[
                "Aim for 3-5 Zone 2 workouts per week for optimal aerobic development",
                "Maintain a cadence of 170-180 steps per minute for running efficiency",
                "Include variety in your workouts to prevent adaptation plateaus",
                "Ensure proper recovery with adequate sleep and nutrition",
                "Consider periodizing your training with focused blocks every 4-6 weeks"
              ].map((recommendation, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Box 
                    sx={{ 
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 2,
                      p: 2,
                      background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${theme.palette.primary.main}05)`,
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.divider}`,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: `linear-gradient(135deg, ${theme.palette.primary.main}08, ${theme.palette.secondary.main}08)`,
                        transform: 'translateX(4px)',
                      }
                    }}
                  >
                    <Lightbulb 
                      sx={{ 
                        color: 'primary.main',
                        fontSize: 20,
                        mt: 0.25,
                      }} 
                    />
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: 'text.primary',
                        fontWeight: 500,
                      }}
                    >
                      {recommendation}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Insights;
