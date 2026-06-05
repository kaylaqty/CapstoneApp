import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Badge, Card, SectionTitle, StatCard } from '../../src/components/ui';
import { colors, spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AnalyticsSnapshot, QuizResult, StudentProgress } from '../../src/models/types';
import { computeAnalytics, getProgress, getQuizResults } from '../../src/services/dataService';
import { accuracyColor, formatDate } from '../../src/utils/helpers';

const chartConfig = {
  backgroundGradientFrom: colors.white,
  backgroundGradientTo: colors.white,
  decimalPlaces: 0,
  color: (o = 1) => `rgba(79, 70, 229, ${o})`,
  labelColor: () => colors.textMuted,
  propsForDots: { r: '4', strokeWidth: '2', stroke: colors.primary },
};

export default function ProgressScreen() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [quizzes, setQuizzes] = useState<QuizResult[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!user) return;
        const [p, q, a] = await Promise.all([
          getProgress(user.id),
          getQuizResults(user.id),
          computeAnalytics(user.id),
        ]);
        if (!active) return;
        setProgress(p);
        setQuizzes(q);
        setAnalytics(a);
      })();
      return () => {
        active = false;
      };
    }, [user])
  );

  const width = Dimensions.get('window').width - spacing.lg * 2 - spacing.lg * 2;
  const chartWidth = Math.max(width, 260);

  // Oldest -> newest for the trend line.
  const trend = [...progress].reverse().slice(-6);
  const hasTrend = trend.length >= 2;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>My Progress</Text>

      <View style={styles.statRow}>
        <StatCard label="Sessions" value={analytics?.totalSessions ?? 0} color={colors.primary} />
        <StatCard label="Avg Accuracy" value={analytics?.avgAccuracy ?? 0} suffix="%" color={colors.success} />
        <StatCard label="Avg WPM" value={analytics?.avgWpm ?? 0} color={colors.accent} />
      </View>

      <SectionTitle>Accuracy Trend</SectionTitle>
      <Card>
        {hasTrend ? (
          <LineChart
            data={{
              labels: trend.map((_, i) => `#${i + 1}`),
              datasets: [{ data: trend.map((t) => t.accuracy) }],
            }}
            width={chartWidth}
            height={200}
            chartConfig={chartConfig}
            bezier
            fromZero
            yAxisSuffix="%"
            style={{ borderRadius: 12 }}
          />
        ) : (
          <Text style={styles.muted}>Complete at least 2 reading sessions to see your trend.</Text>
        )}
      </Card>

      <SectionTitle>Reading History</SectionTitle>
      {progress.length === 0 ? (
        <Card><Text style={styles.muted}>No reading sessions yet.</Text></Card>
      ) : (
        progress.map((p) => (
          <Card key={p.id}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{p.materialTitle}</Text>
                <Text style={styles.muted}>{formatDate(p.createdAt)} · {p.wpm} WPM</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.score, { color: accuracyColor(p.accuracy) }]}>{p.accuracy}%</Text>
                {!p.synced && <Badge text="not synced" color={colors.warning} />}
              </View>
            </View>
          </Card>
        ))
      )}

      <SectionTitle>Quiz Results</SectionTitle>
      {quizzes.length === 0 ? (
        <Card><Text style={styles.muted}>No quizzes taken yet.</Text></Card>
      ) : (
        quizzes.map((q) => (
          <Card key={q.id}>
            <View style={styles.row}>
              <Text style={styles.title}>Quiz · {formatDate(q.createdAt)}</Text>
              <Text style={[styles.score, { color: accuracyColor((q.score / q.total) * 100) }]}>
                {q.score}/{q.total}
              </Text>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  score: { fontSize: 18, fontWeight: '800' },
  muted: { color: colors.textMuted },
});
