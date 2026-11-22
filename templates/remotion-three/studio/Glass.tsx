import type {CSSProperties, ReactNode} from 'react';
import theme from '../../../production/brand-theme.json';

export const palette = theme.palette;
const glass = theme.glassmorphism;

export const GlassPanel = ({children, style}: {children: ReactNode; style?: CSSProperties}) =>
  <div style={{
    background: glass.surfaceFill,
    backdropFilter: `blur(${glass.backdropBlurPx}px)`,
    border: `2px solid ${glass.edgeColor}`,
    borderRadius: 24,
    boxShadow: glass.shadow,
    ...style,
  }}>{children}</div>;

export const GlassTile = ({children, accent, available}: {
  children: ReactNode;
  accent?: string;
  available: boolean;
}) => <GlassPanel style={{
  flex: 1,
  minWidth: 0,
  padding: '12px 0',
  textAlign: 'center',
  fontWeight: 750,
  fontSize: 42,
  opacity: available ? 1 : 0.46,
  color: accent ?? palette.text,
  borderColor: accent ?? glass.edgeColor,
}}>{children}</GlassPanel>;
