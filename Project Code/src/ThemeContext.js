import { createContext } from 'react'

// Shared so chart components can pick readable text and grid colours for the current theme.
export const ThemeContext = createContext('light')
