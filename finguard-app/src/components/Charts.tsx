import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';

interface BarPair {
  label: string;
  income: number;
  expense: number;
}

export function IncomeExpenseBarChart({ data }: { data: BarPair[] }) {
  const { theme } = useTheme();
  const maxVal = Math.max(...data.flatMap((d) => [d.income, d.expense]), 100);

  const chartHeight = 140;
  const barWidth = 14;
  const groupWidth = 68;
  const svgWidth = Math.max(data.length * groupWidth + 24, 280);

  return (
    <View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Income</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: theme.colors.danger }]} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Expenses</Text>
        </View>
      </View>
      <Svg
        width="100%"
        height={chartHeight + 28}
        viewBox={`0 0 ${svgWidth} ${chartHeight + 28}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {data.map((item, idx) => {
          const xBase = 18 + idx * groupWidth;
          const incH = Math.max((item.income / maxVal) * (chartHeight - 16), 4);
          const expH = Math.max((item.expense / maxVal) * (chartHeight - 16), 4);
          return (
            <G key={item.label}>
              <Rect
                x={xBase}
                y={chartHeight - incH}
                width={barWidth}
                height={incH}
                rx={5}
                fill={theme.colors.primary}
              />
              <Rect
                x={xBase + barWidth + 6}
                y={chartHeight - expH}
                width={barWidth}
                height={expH}
                rx={5}
                fill={theme.colors.danger}
              />
              <SvgText
                x={xBase + barWidth + 2}
                y={chartHeight + 18}
                fontSize="11"
                fill={theme.colors.textSecondary}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function HealthScoreRing({
  score,
  label,
  size = 64,
}: {
  score: number;
  label: string;
  size?: number;
}) {
  const { theme } = useTheme();
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const ringColor =
    clamped >= 80
      ? theme.colors.primary
      : clamped >= 60
        ? theme.colors.info
        : clamped >= 40
          ? theme.colors.warning
          : theme.colors.danger;

  return (
    <View style={styles.ringWrap}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.border}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={ringColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={[styles.ringScore, { color: theme.colors.textPrimary }]}>{clamped}</Text>
        </View>
      </View>
      <Text style={[styles.ringLabel, { color: ringColor }]}>{label}</Text>
    </View>
  );
}

interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function CategoryDonutChart({ data }: { data: DonutSlice[] }) {
  const { theme } = useTheme();
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total <= 0) return null;

  const size = 148;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <View style={styles.donutContainer}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size}>
          {data.map((slice) => {
            const pct = slice.value / total;
            const dash = pct * circumference;
            const gap = circumference - dash;
            const rotation = (cumulative / total) * 360 - 90;
            cumulative += slice.value;
            return (
              <Circle
                key={slice.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={slice.color}
                strokeWidth={strokeWidth}
                fill="transparent"
                strokeDasharray={`${dash} ${gap}`}
                rotation={rotation}
                origin={`${size / 2}, ${size / 2}`}
              />
            );
          })}
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={[styles.donutTotalLabel, { color: theme.colors.textMuted }]}>Categories</Text>
          <Text style={[styles.donutTotalCount, { color: theme.colors.textPrimary }]}>
            {data.length}
          </Text>
        </View>
      </View>

      <View style={styles.donutLegend}>
        {data.map((slice) => {
          const pct = Math.round((slice.value / total) * 100);
          return (
            <View key={slice.label} style={styles.donutLegendRow}>
              <View style={[styles.dot, { backgroundColor: slice.color }]} />
              <Text
                numberOfLines={1}
                style={[styles.donutLegendLabel, { color: theme.colors.textSecondary }]}
              >
                {slice.label}
              </Text>
              <Text style={[styles.donutLegendPct, { color: theme.colors.textPrimary }]}>
                {pct}%
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ringWrap: {
    alignItems: 'center',
    gap: 4,
  },
  ringCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringScore: {
    fontSize: 16,
    fontWeight: '800',
  },
  ringLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  donutContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 6,
  },
  donutTotalLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  donutTotalCount: {
    fontSize: 20,
    fontWeight: '800',
  },
  donutLegend: {
    flex: 1,
    minWidth: 160,
    gap: 8,
  },
  donutLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  donutLegendLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  donutLegendPct: {
    fontSize: 13,
    fontWeight: '800',
  },
});
