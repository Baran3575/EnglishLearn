import React from 'react';
import { SkillKey } from '../types/learning';

interface SkillRadarChartProps {
  skillScores: Record<SkillKey, number>;
}

const AXES: Array<{ key: SkillKey; label: string }> = [
  { key: 'vocabulary', label: 'Kelime' },
  { key: 'grammar', label: 'Dilbilgisi' },
  { key: 'reading', label: 'Okuma' },
  { key: 'speaking', label: 'Konuşma' },
  { key: 'listening', label: 'Dinleme' },
];

export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({
  skillScores,
}) => {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 86;

  const getPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / AXES.length - Math.PI / 2;
    const r = (Math.max(12, pct) / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const rings = [25, 50, 75, 100];

  const dataPoints = AXES.map((axis, idx) => {
    const raw = skillScores[axis.key];
    const value = raw < 0 ? 35 : raw;
    return getPoint(idx, value);
  });

  const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      style={{ maxWidth: 260, display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="5 boyutlu beceri profili radarı"
    >
      {rings.map((ring) => {
        const pts = AXES.map((_, idx) => {
          const p = getPoint(idx, ring);
          return `${p.x},${p.y}`;
        }).join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="var(--border)"
            strokeWidth={1.2}
          />
        );
      })}

      {AXES.map((_, idx) => {
        const outer = getPoint(idx, 100);
        return (
          <line
            key={idx}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="var(--border)"
            strokeWidth={1.2}
          />
        );
      })}

      <polygon
        points={polygonPoints}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />

      {dataPoints.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r={4.5}
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth={2}
        />
      ))}

      {AXES.map((axis, idx) => {
        const angle = (Math.PI * 2 * idx) / AXES.length - Math.PI / 2;
        const labelRadius = radius + 24;
        const lx = cx + labelRadius * Math.cos(angle);
        const ly = cy + labelRadius * Math.sin(angle);
        return (
          <text
            key={axis.key}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--ink)"
            fontSize="13"
            fontWeight="700"
            fontFamily="var(--font-sans)"
          >
            {axis.label}
          </text>
        );
      })}
    </svg>
  );
};
