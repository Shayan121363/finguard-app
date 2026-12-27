import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';

interface BarPair {
  label: string;
  income: number;
  expense: number;
}

export function IncomeExpenseBarChart({ data }: { data: BarPair[] }) {
  const { theme } = useTheme();
  const maxVal = Math.max(
    ...data.flatMap((d) => [d.income, d.expense]),
    100
  );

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
                rx={4}
                fill={theme.colors.primary}
              />
              <Rect
                x={xBase + barWidth + 6}
                y={chartHeight - expH}
                width={barWidth}
                height={expH}
                rx={4}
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
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
