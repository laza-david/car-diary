import type { CSSProperties } from 'react'

// The tooltip always has a light background, so its text must always be dark (also in dark mode)
export const tooltipContentStyle: CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #e5e5e5',
  borderRadius: 12,
  color: '#171717',
}

export const tooltipLabelStyle: CSSProperties = {
  color: '#171717',
  fontWeight: 600,
}

export const tooltipItemStyle: CSSProperties = {
  color: '#404040',
}