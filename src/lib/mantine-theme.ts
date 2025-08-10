import { createTheme } from '@mantine/core';

export const theme = createTheme({
  // IronLogic Design System Colors
  colors: {
    // Forest green scale (primary color)
    forest: [
      '#f0f7ed', // 50
      '#deecd6', // 100
      '#bfdbaf', // 200
      '#98c47e', // 300
      '#6fa64f', // 400
      '#4a7c59', // 500
      '#2d5016', // 600 - main brand color
      '#1a3309', // 700
      '#0f1e05', // 800
      '#080f03', // 900
    ],
    // Light gray scale
    gray: [
      '#f8f9fa', // 50
      '#e9ecef', // 100
      '#dee2e6', // 200
      '#ced4da', // 300
      '#adb5bd', // 400
      '#6c757d', // 500
      '#495057', // 600
      '#343a40', // 700
      '#212529', // 800
      '#1b1b1b', // 900
    ],
  },
  
  // Set forest green as the primary color
  primaryColor: 'forest',
  primaryShade: 6, // Use forest.6 (#2d5016) as primary
  
  // Typography using Inter font
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  fontFamilyMonospace: 'Fira Code, Consolas, Monaco, monospace',
  
  // Font sizes following design system
  fontSizes: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    md: '1rem',       // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '2rem',    // 32px
    '4xl': '2.5rem',  // 40px
  },
  
  // Spacing using 4px base unit
  spacing: {
    xs: '0.25rem',  // 4px
    sm: '0.5rem',   // 8px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
    '2xl': '3rem',  // 48px
    '3xl': '4rem',  // 64px
  },
  
  // Border radius
  radius: {
    xs: '2px',
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
  },
  
  // Component-specific overrides
  components: {
    Button: {
      styles: {
        root: {
          borderRadius: '6px',
          fontWeight: 500,
        },
      },
    },
    Card: {
      styles: {
        root: {
          backgroundColor: '#f8f9fa', // gray.50
          borderColor: '#e9ecef',     // gray.100
        },
      },
    },
    TextInput: {
      styles: {
        input: {
          borderColor: '#dee2e6',     // gray.200
          '&:focus': {
            borderColor: '#2d5016',   // forest.600
          },
        },
      },
    },
    PasswordInput: {
      styles: {
        input: {
          borderColor: '#dee2e6',     // gray.200
          '&:focus': {
            borderColor: '#2d5016',   // forest.600
          },
        },
      },
    },
  },
});