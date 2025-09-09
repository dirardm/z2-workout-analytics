import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Button,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Chip
} from '@mui/material';
import { CloudUpload, CheckCircle } from '@mui/icons-material';
import { ProcessedWorkoutData } from '@/types';
import { parseTimeSeriesCSV, parseSummaryCSV } from '../utils/csvParser';

interface CSVUploaderProps {
  onDataProcessed: (data: ProcessedWorkoutData) => void;
}

interface FileStatus {
  name: string;
  uploaded: boolean;
  error?: string;
}

const CSVUploader: React.FC<CSVUploaderProps> = ({ onDataProcessed }) => {
  const [files, setFiles] = useState<{ [key: string]: File }>({});
  const [fileStatus, setFileStatus] = useState<{ [key: string]: FileStatus }>({});

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, fileType: string, fileName: string) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setFiles(prev => ({ ...prev, [fileType]: file }));
      setFileStatus(prev => ({
        ...prev,
        [fileType]: { name: fileName, uploaded: true }
      }));
    }
  };

  const processFiles = async () => {
    try {
      // Process all files
      const fileReaders = Object.entries(files).map(([fileType, file]) => {
        return new Promise<{ type: string; content: string }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            resolve({ type: fileType, content: e.target?.result as string });
          };
          reader.onerror = () => {
            reject(new Error(`Failed to read file: ${file.name}`));
          };
          reader.readAsText(file);
        });
      });

      const fileContents = await Promise.all(fileReaders);
      
      // Process the data
      const result: ProcessedWorkoutData = {
        summaries: [],
        hrData: { '75min': [], '120min': [] },
        cadenceData: { '75min': [], '120min': [] }
      };

      fileContents.forEach(({ type, content }) => {
        try {
          if (type === 'summary') {
            result.summaries = parseSummaryCSV(content);
            console.log('Summary data parsed:', result.summaries.length, 'records');
          } else if (type === 'hr75') {
            result.hrData['75min'] = parseTimeSeriesCSV(content);
            console.log('HR 75min data parsed:', result.hrData['75min'].length, 'records');
          } else if (type === 'hr120') {
            result.hrData['120min'] = parseTimeSeriesCSV(content);
            console.log('HR 120min data parsed:', result.hrData['120min'].length, 'records');
          } else if (type === 'cadence75') {
            result.cadenceData['75min'] = parseTimeSeriesCSV(content);
            console.log('Cadence 75min data parsed:', result.cadenceData['75min'].length, 'records');
          } else if (type === 'cadence120') {
            result.cadenceData['120min'] = parseTimeSeriesCSV(content);
            console.log('Cadence 120min data parsed:', result.cadenceData['120min'].length, 'records');
          }
        } catch (error) {
          console.error(`Error processing ${type}:`, error);
          setFileStatus(prev => ({
            ...prev,
            [type]: { ...prev[type], error: `Processing error: ${error.message}` }
          }));
        }
      });

      console.log('Final processed data:', result);
      onDataProcessed(result);
    } catch (error) {
      console.error('Error processing files:', error);
      alert(`Error processing files: ${error.message}`);
    }
  };

  const allFilesUploaded = () => {
    const requiredFiles = ['summary', 'hr75', 'hr120', 'cadence75', 'cadence120'];
    return requiredFiles.every(fileType => files[fileType]);
  };

  const fileSteps = [
    { key: 'summary', label: 'Workout Summary Data', fileName: 'Zone 2 Workouts Summary - Sheet1.csv' },
    { key: 'hr75', label: 'HR Data - 75min Workouts', fileName: 'Cadence_HR_Tracker_Short_Z2 - HR_Short_Z2 (1).csv' },
    { key: 'hr120', label: 'HR Data - 120min Workouts', fileName: 'Cadence_HR_Tracker_Long_Z2 - HR_Long_Z2 (1).csv' },
    { key: 'cadence75', label: 'Cadence Data - 75min Workouts', fileName: 'Cadence_HR_Tracker_Short_Z2 - Cadence_Short_Z2 (1).csv' },
    { key: 'cadence120', label: 'Cadence Data - 120min Workouts', fileName: 'Cadence_HR_Tracker_Long_Z2 - Cadence_Long_Z2 (1).csv' }
  ];

  return (
    <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom align="center">
        Workout Analytics Dashboard
      </Typography>
      <Typography variant="body1" gutterBottom align="center" sx={{ mb: 3 }}>
        Upload your workout data files to analyze your performance
      </Typography>
      
      <Stepper activeStep={-1} orientation="vertical" sx={{ mb: 3 }}>
        {fileSteps.map((step) => (
          <Step key={step.key} completed={!!files[step.key]}>
            <StepLabel>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography>{step.label}</Typography>
                {files[step.key] && <CheckCircle color="success" />}
                {fileStatus[step.key]?.error && (
                  <Alert severity="error" sx={{ py: 0, mt: 1 }}>
                    {fileStatus[step.key].error}
                  </Alert>
                )}
              </Box>
            </StepLabel>
          </Step>
        ))}
      </Stepper>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
        {fileSteps.map(({ key, label, fileName }) => (
          <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1, border: '1px solid', 
                borderColor: files[key] ? 'success.main' : 'grey.300', borderRadius: 1 }}>
            <Button
              variant="outlined"
              component="label"
              startIcon={<CloudUpload />}
              size="small"
            >
              {label}
              <input
                type="file"
                hidden
                accept=".csv"
                onChange={(e) => handleFileUpload(e, key, fileName)}
              />
            </Button>
            <Typography variant="body2" sx={{ flexGrow: 1 }}>
              {files[key] ? files[key].name : 'No file selected'}
            </Typography>
            {files[key] && (
              <Chip 
                label="Uploaded" 
                size="small" 
                color="success" 
                variant="outlined"
              />
            )}
          </Box>
        ))}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Button
          variant="contained"
          onClick={processFiles}
          disabled={!allFilesUploaded()}
          size="large"
        >
          Analyze Data
        </Button>
      </Box>
    </Paper>
  );
};

export default CSVUploader;
