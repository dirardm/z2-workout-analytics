import { createTheme } from '@mui/material/styles';

export const mocha = {
  base: '#1e1e2e',
  mantle: '#181825',
  crust: '#11111b',
  surface0: '#313244',
  surface1: '#45475a',
  surface2: '#585b70',
  overlay0: '#6c7086',
  overlay1: '#7f849c',
  subtext0: '#a6adc8',
  subtext1: '#bac2de',
  text: '#cdd6f4',
  mauve: '#cba6f7',
  red: '#f38ba8',
  peach: '#fab387',
  yellow: '#f9e2af',
  green: '#a6e3a1',
  teal: '#94e2d5',
  sky: '#89dceb',
  sapphire: '#74c7ec',
  blue: '#89b4fa',
  lavender: '#b4befe',
  pink: '#f5c2e7',
};

export const chartColors = {
  heartRate: { main: mocha.red,    light: 'rgba(243,139,168,0.12)' },
  cadence:   { main: mocha.blue,   light: 'rgba(137,180,250,0.12)' },
  speed:     { main: mocha.green,  light: 'rgba(166,227,161,0.12)' },
  calories:  { main: mocha.peach,  light: 'rgba(250,179,135,0.12)' },
  distance:  { main: mocha.sky,    light: 'rgba(137,220,235,0.12)' },
  workouts:  { main: mocha.mauve,  light: 'rgba(203,166,247,0.12)' },
};

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:    { main: mocha.mauve },
    secondary:  { main: mocha.blue },
    error:      { main: mocha.red },
    warning:    { main: mocha.peach },
    success:    { main: mocha.green },
    info:       { main: mocha.sky },
    background: { default: mocha.base, paper: mocha.mantle },
    text:       { primary: mocha.text, secondary: mocha.subtext0 },
    divider:    mocha.surface0,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard:  { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTableCell: {
      styleOverrides: { root: { borderBottomColor: mocha.surface0 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
  },
});
