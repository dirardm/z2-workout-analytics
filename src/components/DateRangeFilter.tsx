import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { CalendarMonth, Clear } from '@mui/icons-material';
import { mocha } from '../theme';

interface DateRangeFilterProps {
  dateRange: [Date | null, Date | null];
  onDateRangeChange: (range: [Date | null, Date | null]) => void;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({ dateRange, onDateRangeChange }) => {
  const [startDate, endDate] = dateRange;
  const hasFilter = !!(startDate || endDate);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: mocha.subtext0 }}>
          <CalendarMonth sx={{ fontSize: 18 }} />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>Filter by date</Typography>
        </Box>

        <DesktopDatePicker
          label="Start date"
          value={startDate}
          onChange={v => onDateRangeChange([v, endDate])}
          slotProps={{ textField: { size: 'small' } }}
        />

        <Typography variant="body2" sx={{ color: mocha.overlay0 }}>to</Typography>

        <DesktopDatePicker
          label="End date"
          value={endDate}
          onChange={v => onDateRangeChange([startDate, v])}
          slotProps={{ textField: { size: 'small' } }}
        />

        {hasFilter && (
          <Button
            size="small"
            startIcon={<Clear sx={{ fontSize: 14 }} />}
            onClick={() => onDateRangeChange([null, null])}
            sx={{
              color: mocha.red,
              fontWeight: 600,
              fontSize: '0.8rem',
              minWidth: 'auto',
              px: 1.5,
              py: 0.5,
              borderRadius: 1.5,
              '&:hover': { bgcolor: `${mocha.red}18` },
            }}
          >
            Clear
          </Button>
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default DateRangeFilter;
