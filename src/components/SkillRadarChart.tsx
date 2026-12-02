import React from 'react';
import { SkillKey } from '../types/learning';

interface SkillRadarChartProps {
  skillScores: Partial<Record<SkillKey, number | null>>;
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
  const width = 300;
  const height = 224;
  const cx = width / 2;
  const cy = 114;
  const radius = 68;

  const getAngle = (index: number) =>
    (Math.PI * 2 * index) / AXES.length - Math.PI / 2;

  const getPoint = (index: number, pct: number) => {
    const angle = getAngle(index);
    const clamped = Math.min(100, Math.max(0, pct));
    const r = (clamped / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const rings = [25, 50, 75, 100];

  const axisData = AXES.map((axis, idx) => {
    const raw = skillScores[axis.key];
    const skipped = raw == null || Number.isNaN(raw) || raw < 0;
    const clamped = skipped ? 0 : Math.min(100, Math.max(0, raw));
    const displayScore = Math.round(clamped);
    return {
      ...axis,
      idx,
      skipped,
      score: clamped,
      displayScore,
      point: getPoint(idx, clamped),
    };
  });

  const hasEvaluatedSkill = axisData.some((item) => !item.skipped);
  const polygonPoints = axisData
    .map((item) => `${item.point.x},${item.point.y}`)
    .join(' ');
  const ariaSummary = axisData
    .map(
      (item) =>
        `${item.label}: ${item.skipped ? 'Atlandı' : `%${item.displayScore}`}`
    )
    .join(', ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{
        maxWidth: width,
        height: 'auto',
        display: 'block',
        margin: '0 auto',
      }}
      role="img"
      aria-label={`5 boyutlu beceri profili radarı — ${ariaSummary}`}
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
            strokeWidth={1}
          />
        );
      })}

      {axisData.map((item) => {
        const outer = getPoint(item.idx, 100);
        return (
          <line
            key={item.key}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke={item.skipped ? 'var(--ink-muted)' : 'var(--border)'}
            strokeOpacity={item.skipped ? 0.5 : 1}
            strokeWidth={item.skipped ? 1.2 : 1}
            strokeDasharray={item.skipped ? '3.5 3.5' : undefined}
          />
        );
      })}

      {hasEvaluatedSkill && (
        <polygon
          points={polygonPoints}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )}

      {axisData.map((item) =>
        item.skipped ? null : (
          <circle
            key={item.key}
            cx={item.point.x}
            cy={item.point.y}
            r={4}
            fill="var(--accent)"
            stroke="var(--surface)"
            strokeWidth={1.75}
          />
        )
      )}

      {axisData.map((item) => {
        const angle = getAngle(item.idx);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const textAnchor: 'start' | 'end' | 'middle' =
          cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle';

        const labelRadius = sin > 0.5 ? radius + 16 : radius + 13;
        const lx = cx + labelRadius * cos;
        let ly = cy + labelRadius * sin;
        if (sin < -0.8) {
          ly = cy - (item.skipped ? radius + 27 : radius + 16);
        } else if (item.skipped && sin < 0) {
          ly -= 5;
        }

        return (
          <text
            key={item.key}
            x={lx}
            y={ly}
            textAnchor={textAnchor}
            dominantBaseline="middle"
            fill={item.skipped ? 'var(--ink-muted)' : 'var(--ink)'}
            fontSize="12"
            fontWeight={item.skipped ? '500' : '600'}
            fontFamily="var(--font-sans)"
          >
            {item.label}
            {item.skipped && (
              <tspan
                x={lx}
                dy="13"
                fontSize="11"
                fontWeight="500"
                fill="var(--ink-muted)"
              >
                Atlandı
              </tspan>
            )}
          </text>
        );
      })}
    </svg>
  );
};
