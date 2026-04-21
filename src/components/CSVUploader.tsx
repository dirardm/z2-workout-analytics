import React, { useState, useRef } from 'react';
import {
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Grid,
} from '@mui/material';
import {
  CloudUpload,
  CheckCircle,
  Analytics,
  MonitorHeart,
  DirectionsRun,
  UploadFile,
} from '@mui/icons-material';
import type { ProcessedWorkoutData } from '../types';
import { parseTimeSeriesCSV, parseSummaryCSV } from '../utils/csvParser';
import { mocha } from '../theme';

interface CSVUploaderProps {
  onDataProcessed: (data: ProcessedWorkoutData) => void;
}

const FILE_DEFS = [
  {
    key: 'summary',
    label: 'Workout Summary',
    description: 'All sessions with dates, distance, HR zones',
    hint: 'Zone 2 Workouts Summary — Sheet1.csv',
    icon: Analytics,
    color: mocha.mauve,
  },
  {
    key: 'hr75',
    label: 'Heart Rate — 75 min',
    description: 'Minute-by-minute HR for shorter sessions',
    hint: 'HR_Short_Z2 (1).csv',
    icon: MonitorHeart,
    color: mocha.red,
  },
  {
    key: 'hr120',
    label: 'Heart Rate — 120 min',
    description: 'Minute-by-minute HR for longer sessions',
    hint: 'HR_Long_Z2 (1).csv',
    icon: MonitorHeart,
    color: mocha.red,
  },
  {
    key: 'cadence75',
    label: 'Cadence — 75 min',
    description: 'Minute-by-minute cadence for shorter sessions',
    hint: 'Cadence_Short_Z2 (1).csv',
    icon: DirectionsRun,
    color: mocha.blue,
  },
  {
    key: 'cadence120',
    label: 'Cadence — 120 min',
    description: 'Minute-by-minute cadence for longer sessions',
    hint: 'Cadence_Long_Z2 (1).csv',
    icon: DirectionsRun,
    color: mocha.blue,
  },
] as const;

type FileKey = typeof FILE_DEFS[number]['key'];

interface FileCardProps {
  def: typeof FILE_DEFS[number];
  file: File | undefined;
  error: string | undefined;
  dragging: boolean;
  onFile: (key: FileKey, file: File) => void;
  onDragOver: (e: React.DragEvent, key: FileKey) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, key: FileKey) => void;
}

const FileCard: React.FC<FileCardProps> = ({
  def, file, error, dragging, onFile, onDragOver, onDragLeave, onDrop,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploaded = !!file;
  const Icon = def.icon;

  return (
    <Box
      onClick={() => inputRef.current?.click()}
      onDragOver={e => onDragOver(e, def.key)}
      onDragLeave={onDragLeave}
      onDrop={e => onDrop(e, def.key)}
      sx={{
        p: 2,
        borderRadius: 2,
        border: '1px solid',
        borderColor: dragging ? def.color : uploaded ? `${def.color}55` : mocha.surface0,
        background: dragging ? `${def.color}12` : uploaded ? `${def.color}08` : 'transparent',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        userSelect: 'none',
        '&:hover': {
          borderColor: def.color,
          background: `${def.color}10`,
        },
      }}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        accept=".csv"
        onChange={e => { if (e.target.files?.[0]) onFile(def.key, e.target.files[0]); }}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            flexShrink: 0,
            width: 40,
            height: 40,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `${def.color}18`,
          }}
        >
          {uploaded
            ? <CheckCircle sx={{ fontSize: 20, color: mocha.green }} />
            : <Icon sx={{ fontSize: 20, color: uploaded ? def.color : mocha.overlay0 }} />}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: uploaded ? mocha.text : mocha.subtext1, lineHeight: 1.3 }}>
            {def.label}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: mocha.overlay0,
              display: 'block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {file ? file.name : def.hint}
          </Typography>
        </Box>

        {uploaded ? (
          <Chip
            label="Ready"
            size="small"
            sx={{
              flexShrink: 0,
              bgcolor: `${mocha.green}18`,
              color: mocha.green,
              fontSize: '0.68rem',
              height: 20,
              fontWeight: 700,
            }}
          />
        ) : (
          <CloudUpload sx={{ flexShrink: 0, fontSize: 18, color: mocha.surface1 }} />
        )}
      </Box>

      {error && (
        <Typography variant="caption" sx={{ color: mocha.red, mt: 0.75, display: 'block' }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

const CSVUploader: React.FC<CSVUploaderProps> = ({ onDataProcessed }) => {
  const [files, setFiles] = useState<Partial<Record<FileKey, File>>>({});
  const [errors, setErrors] = useState<Partial<Record<FileKey, string>>>({});
  const [dragging, setDragging] = useState<FileKey | null>(null);
  const [processing, setProcessing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const handleFile = (key: FileKey, file: File) => {
    setFiles(prev => ({ ...prev, [key]: file }));
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
    setGlobalError(null);
  };

  const handleDragOver = (e: React.DragEvent, key: FileKey) => {
    e.preventDefault();
    setDragging(key);
  };
  const handleDragLeave = () => setDragging(null);
  const handleDrop = (e: React.DragEvent, key: FileKey) => {
    e.preventDefault();
    setDragging(null);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(key, file);
  };

  const uploadedCount = FILE_DEFS.filter(d => files[d.key]).length;
  const allReady = uploadedCount === FILE_DEFS.length;

  const processFiles = async () => {
    setProcessing(true);
    setGlobalError(null);
    try {
      const contents = await Promise.all(
        (Object.entries(files) as [FileKey, File][]).map(
          ([key, file]) =>
            new Promise<{ key: FileKey; content: string }>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = e => resolve({ key, content: e.target?.result as string });
              reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
              reader.readAsText(file);
            })
        )
      );

      const result: ProcessedWorkoutData = {
        summaries: [],
        hrData: { '75min': [], '120min': [] },
        cadenceData: { '75min': [], '120min': [] },
      };

      const parseErrors: string[] = [];
      contents.forEach(({ key, content }) => {
        try {
          if (key === 'summary')    result.summaries          = parseSummaryCSV(content);
          else if (key === 'hr75')  result.hrData['75min']     = parseTimeSeriesCSV(content);
          else if (key === 'hr120') result.hrData['120min']    = parseTimeSeriesCSV(content);
          else if (key === 'cadence75')  result.cadenceData['75min']  = parseTimeSeriesCSV(content);
          else if (key === 'cadence120') result.cadenceData['120min'] = parseTimeSeriesCSV(content);
        } catch (err: any) {
          parseErrors.push(`${key}: ${err.message}`);
        }
      });

      if (parseErrors.length > 0) {
        setGlobalError(`Parse errors — ${parseErrors.join('; ')}`);
        return;
      }

      onDataProcessed(result);
    } catch (err: any) {
      setGlobalError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto', py: 5 }}>
      {/* Hero */}
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 68,
            height: 68,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${mocha.mauve}22, ${mocha.blue}22)`,
            border: `1px solid ${mocha.mauve}44`,
            mb: 2.5,
          }}
        >
          <UploadFile sx={{ fontSize: 32, color: mocha.mauve }} />
        </Box>
        <Typography variant="h4" sx={{ mb: 1.5, color: mocha.text }}>
          Z2 Workout Analytics
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: mocha.subtext0, maxWidth: 440, mx: 'auto', lineHeight: 1.75 }}
        >
          Upload your five Garmin CSV exports to analyse heart-rate and cadence patterns across all your Zone 2 sessions.
        </Typography>
      </Box>

      {/* Summary card — full width */}
      <FileCard
        def={FILE_DEFS[0]}
        file={files[FILE_DEFS[0].key]}
        error={errors[FILE_DEFS[0].key]}
        dragging={dragging === FILE_DEFS[0].key}
        onFile={handleFile}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      />

      {/* HR + Cadence cards — 2×2 grid */}
      <Grid container spacing={1.5} sx={{ mt: 1.5 }}>
        {FILE_DEFS.slice(1).map(def => (
          <Grid size={{ xs: 12, sm: 6 }} key={def.key}>
            <FileCard
              def={def}
              file={files[def.key]}
              error={errors[def.key]}
              dragging={dragging === def.key}
              onFile={handleFile}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            />
          </Grid>
        ))}
      </Grid>

      {/* Progress dots + count */}
      <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
        {FILE_DEFS.map(def => (
          <Box
            key={def.key}
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: files[def.key] ? def.color : mocha.surface1,
              transition: 'all 0.25s ease',
              transform: files[def.key] ? 'scale(1.35)' : 'scale(1)',
            }}
          />
        ))}
        <Typography variant="caption" sx={{ color: mocha.subtext0, ml: 1 }}>
          {uploadedCount} / {FILE_DEFS.length} files ready
        </Typography>
      </Box>

      {/* Global error */}
      {globalError && (
        <Alert severity="error" sx={{ mt: 2.5, borderRadius: 2 }}>
          {globalError}
        </Alert>
      )}

      {/* CTA */}
      <Box sx={{ mt: 3.5, display: 'flex', justifyContent: 'center' }}>
        <Button
          variant="contained"
          size="large"
          onClick={processFiles}
          disabled={!allReady || processing}
          startIcon={processing
            ? <CircularProgress size={18} sx={{ color: 'inherit' }} />
            : <Analytics />}
          sx={{
            px: 5,
            py: 1.5,
            fontWeight: 600,
            fontSize: '0.95rem',
            borderRadius: 2,
            background: allReady && !processing
              ? `linear-gradient(135deg, ${mocha.mauve}, ${mocha.blue})`
              : undefined,
            boxShadow: allReady && !processing ? `0 4px 20px ${mocha.mauve}44` : undefined,
            transition: 'all 0.25s ease',
            '&:not(:disabled):hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 6px 28px ${mocha.mauve}66`,
            },
          }}
        >
          {processing ? 'Analysing…' : 'Analyse Workouts'}
        </Button>
      </Box>
    </Box>
  );
};

export default CSVUploader;
