import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { IconButton, Tooltip, useTheme } from '@mui/material';
import { LightMode, DarkMode } from '@mui/icons-material';
import { ProcessedWorkoutData } from './types';
import CSVUploader from './components/CSVUploader';
import Dashboard from './components/Dashboard';

function App() {
  const [workoutData, setWorkoutData] = useState<ProcessedWorkoutData | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#3f51b5',
      },
      secondary: {
        main: '#f50057',
      },
    },
    typography: {
      h4: {
        fontWeight: 600,
      },
      h6: {
        fontWeight: 500,
      },
    },
  });

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 2, position: 'relative' }}>
        {/* Theme Toggle Button */}
        <Tooltip 
          title={`Switch to ${darkMode ? 'light' : 'dark'} mode`} 
          arrow
          placement="left"
        >
          <IconButton
            onClick={toggleTheme}
            sx={{
              position: 'fixed',
              top: 16,
              right: 16,
              zIndex: 9999,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.secondary.main}15)`,
              color: theme.palette.primary.main,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 3,
              width: 48,
              height: 48,
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              '&:hover': {
                background: theme.palette.primary.main,
                color: 'white',
                transform: 'scale(1.1) rotate(180deg)',
                boxShadow: theme.shadows[8],
                border: `1px solid ${theme.palette.primary.main}`,
              }
            }}
          >
            {darkMode ? <LightMode /> : <DarkMode />}
          </IconButton>
        </Tooltip>

        {!workoutData ? (
          <CSVUploader onDataProcessed={setWorkoutData} />
        ) : (
          <Dashboard workoutData={workoutData} />
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App;
