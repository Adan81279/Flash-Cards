import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';

export default function BarChart({ data, height = 140, barWidth = 28, color = COLORS.accent, labelColor = COLORS.textSecondary }) {
  if (!data || data.length === 0 || data.every((d) => d.value === 0)) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={styles.emptyText}>Sin datos aún</Text>
      </View>
    );
  }

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const chartHeight = height - 24;
  const totalWidth = data.length * (barWidth + 6);

  return (
    <View style={styles.container}>
      <View style={styles.yAxis}>
        <Text style={styles.yLabel}>{maxVal}</Text>
        <Text style={styles.yLabel}>{Math.round(maxVal / 2)}</Text>
        <Text style={styles.yLabel}>0</Text>
      </View>
      <View style={styles.chartArea}>
        <Svg width={totalWidth} height={chartHeight + 10}>
          {data.map((item, i) => {
            const barHeight = Math.max((item.value / maxVal) * chartHeight, 1);
            const x = i * (barWidth + 6);
            const y = chartHeight - barHeight;
            return (
              <React.Fragment key={i}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={4}
                  ry={4}
                  fill={color}
                  opacity={item.value > 0 ? 0.9 : 0.15}
                />
                {item.value > 0 && (
                  <Text
                    style={styles.barValue}
                  >
                    {item.value}
                  </Text>
                )}
              </React.Fragment>
            );
          })}
        </Svg>
        <View style={styles.labelsRow}>
          {data.map((item, i) => (
            <Text key={i} style={[styles.label, { color: labelColor, width: barWidth + 6 }]}>
              {item.label}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  yAxis: {
    width: 24,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 4,
    paddingBottom: 22,
  },
  yLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
  },
  chartArea: {
    flex: 1,
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  label: {
    fontSize: FONTS.small,
    textAlign: 'center',
  },
  barValue: {
    position: 'absolute',
    fontSize: FONTS.small,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
  },
});
