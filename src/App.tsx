import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { ProcessedWorkoutData } from './types';
import CSVUploader from './components/CSVUploader';
import Dashboard from './components/Dashboard';
import ThemeToggle from './components/ThemeToggle';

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
        <ThemeToggle darkMode={darkMode} toggleTheme={toggleTheme} />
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
