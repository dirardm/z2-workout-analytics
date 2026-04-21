import { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import type { ProcessedWorkoutData } from './types';
import { theme } from './theme';
import CSVUploader from './components/CSVUploader';
import Dashboard from './components/Dashboard';

function App() {
  const [workoutData, setWorkoutData] = useState<ProcessedWorkoutData | null>(null);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {!workoutData ? (
          <CSVUploader onDataProcessed={setWorkoutData} />
        ) : (
          <Dashboard workoutData={workoutData} onReset={() => setWorkoutData(null)} />
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App;
