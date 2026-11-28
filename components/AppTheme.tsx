'use client';

import { createTheme, ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';

const theme = createTheme({
  palette: {
    primary: { main: '#0f766e', dark: '#115e59', contrastText: '#ffffff' },
    background: { default: '#f5f7fa', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#475569' },
    divider: '#e2e8f0',
  },
  shape: { borderRadius: 12 },
  typography: { fontFamily: 'var(--app-font)', button: { textTransform: 'none', fontWeight: 650 } },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 40, borderRadius: 10, paddingInline: 16 } } },
    MuiPaper: { styleOverrides: { outlined: { borderColor: '#e2e8f0' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10 }, notchedOutline: { borderColor: '#cbd5e1' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 24 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
  },
});

export default function AppTheme({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
