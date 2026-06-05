import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Button, Card, SectionTitle, StatCard } from '../../src/components/ui';
import { colors, roleColors, spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import {
  computeAnalytics,
  computeLeaderboard,
  getMaterials,
  getProgress,
  getUsers,
} from '../../src/services/dataService';
import { AnalyticsSnapshot, LeaderboardEntry, User } from '../../src/models/types';
import { accuracyColor, formatDate, titleCase } from '../../src/utils/helpers';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot | null>(null);
  const [students, setStudents] = useState<LeaderboardEntry[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [recent, setRecent] = useState<{ title: string; accuracy: number; at: number }[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!user) return;
        const [board, users, materials] = await Promise.all([
          computeLeaderboard(),
          getUsers(),
          getMaterials(),
        ]);
        if (!active) return;
        setStudents(board);
        setAllUsers(users);
        setMaterialsCount(materials.length);

        if (user.role === 'student') {
          const a = await computeAnalytics(user.id);
          const progress = await getProgress(user.id);
          if (!active) return;
          setAnalytics(a);
          setRecent(progress.slice(0, 3).map((p) => ({ title: p.materialTitle, accuracy: p.accuracy, at: p.createdAt })));
        }
      })();
      return () => {
        active = false;
      };
    }, [user])
  );

  if (!user) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Hello, {user.name.split(' ')[0]} 👋</Text>
          <Badge text={titleCase(user.role)} color={roleColors[user.role]} />
        </View>
      </View>

      {user.role === 'student' && (
        <>
          <View style={styles.statRow}>
            <StatCard label="Avg Accuracy" value={analytics?.avgAccuracy ?? 0} suffix="%" color={colors.success} />
            <StatCard label="Avg WPM" value={analytics?.avgWpm ?? 0} color={colors.primary} />
          </View>
          <View style={styles.statRow}>
            <StatCard label="Sessions" value={analytics?.totalSessions ?? 0} color={colors.accent} />
            <StatCard label="Quiz Avg" value={analytics?.avgQuizScore ?? 0} suffix="%" color={colors.primaryDark} />
          </View>

          <Card style={styles.cta}>
            <Text style={styles.ctaTitle}>Ready to read?</Text>
            <Text style={styles.ctaText}>Pick a story, read aloud, and get instant AI feedback on your accuracy and speed.</Text>
            <Button title="Start Reading" onPress={() => router.push('/(tabs)/reading')} />
          </Card>

          <SectionTitle>Recent Activity</SectionTitle>
          {recent.length === 0 ? (
            <Card>
              <Text style={styles.muted}>No reading sessions yet. Start your first one!</Text>
            </Card>
          ) : (
            recent.map((r, i) => (
              <Card key={i}>
                <View style={styles.activityRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activityTitle}>{r.title}</Text>
                    <Text style={styles.muted}>{formatDate(r.at)}</Text>
                  </View>
                  <Text style={[styles.activityScore, { color: accuracyColor(r.accuracy) }]}>{r.accuracy}%</Text>
                </View>
              </Card>
            ))
          )}
        </>
      )}

      {(user.role === 'teacher' || user.role === 'parent') && (
        <>
          <SectionTitle>{user.role === 'teacher' ? 'My Students' : 'My Children'}</SectionTitle>
          {studentsToShow(user, students).length === 0 ? (
            <Card><Text style={styles.muted}>No student activity yet.</Text></Card>
          ) : (
            studentsToShow(user, students).map((s) => (
              <Card key={s.userId}>
                <View style={styles.activityRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activityTitle}>{s.name}</Text>
                    <Text style={styles.muted}>{s.sessions} sessions · {s.avgWpm} WPM</Text>
                  </View>
                  <Text style={[styles.activityScore, { color: accuracyColor(s.avgAccuracy) }]}>{s.avgAccuracy}%</Text>
                </View>
              </Card>
            ))
          )}
        </>
      )}

      {user.role === 'admin' && (
        <>
          <View style={styles.statRow}>
            <StatCard label="Total Users" value={allUsers.length} color={colors.primary} />
            <StatCard label="Students" value={allUsers.filter((u) => u.role === 'student').length} color={colors.success} />
          </View>
          <View style={styles.statRow}>
            <StatCard label="Reading Materials" value={materialsCount} color={colors.accent} />
            <StatCard label="Active Readers" value={students.filter((s) => s.sessions > 0).length} color={colors.primaryDark} />
          </View>
          <SectionTitle>Users by Role</SectionTitle>
          {(['student', 'teacher', 'parent', 'admin'] as const).map((r) => (
            <Card key={r}>
              <View style={styles.activityRow}>
                <Text style={styles.activityTitle}>{titleCase(r)}s</Text>
                <Text style={[styles.activityScore, { color: roleColors[r] }]}>
                  {allUsers.filter((u) => u.role === r).length}
                </Text>
              </View>
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function studentsToShow(user: User, board: LeaderboardEntry[]): LeaderboardEntry[] {
  if (user.role === 'parent' && user.linkedStudentIds) {
    return board.filter((b) => user.linkedStudentIds!.includes(b.userId));
  }
  return board;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  greeting: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.xs },
  statRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  cta: { backgroundColor: colors.primaryLight, borderColor: colors.primary, marginTop: spacing.sm },
  ctaTitle: { fontSize: 18, fontWeight: '800', color: colors.primaryDark, marginBottom: spacing.xs },
  ctaText: { color: colors.text, marginBottom: spacing.md, lineHeight: 20 },
  muted: { color: colors.textMuted },
  activityRow: { flexDirection: 'row', alignItems: 'center' },
  activityTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  activityScore: { fontSize: 18, fontWeight: '800' },
});
