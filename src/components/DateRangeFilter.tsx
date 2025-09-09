import React from 'react';
import { Box, TextField, Typography } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';

interface DateRangeFilterProps {
  dateRange: [Date | null, Date | null];
  onDateRangeChange: (range: [Date | null, Date | null]) => void;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  dateRange,
  onDateRangeChange,
}) => {
  const [startDate, endDate] = dateRange;

  const handleStartDateChange = (newValue: Date | null) => {
    onDateRangeChange([newValue, endDate]);
  };

  const handleEndDateChange = (newValue: Date | null) => {
    onDateRangeChange([startDate, newValue]);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mt: 2 }}>
        <DesktopDatePicker
          label="Start Date"
          value={startDate}
          onChange={handleStartDateChange}
          renderInput={(params) => <TextField {...params} size="small" />}
        />
        <Typography variant="body1">to</Typography>
        <DesktopDatePicker
          label="End Date"
          value={endDate}
          onChange={handleEndDateChange}
          renderInput={(params) => <TextField {...params} size="small" />}
        />
      </Box>
    </LocalizationProvider>
  );
};

export default DateRangeFilter;
