import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/ui';
import { colors, radius, spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { LeaderboardEntry } from '../../src/models/types';
import { computeLeaderboard } from '../../src/services/dataService';

const medals = ['🥇', '🥈', '🥉'];

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      computeLeaderboard().then((b) => {
        if (active) setBoard(b);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>🏆 Leaderboard</Text>
      <Text style={styles.sub}>Top readers ranked by accuracy, fluency and quiz points.</Text>

      {board.length === 0 ? (
        <Card><Text style={styles.muted}>No ranked readers yet.</Text></Card>
      ) : (
        board.map((entry, i) => {
          const isMe = entry.userId === user?.id;
          return (
            <Card key={entry.userId} style={isMe ? styles.meCard : undefined}>
              <View style={styles.row}>
                <View style={styles.rankWrap}>
                  <Text style={styles.rank}>{i < 3 ? medals[i] : `#${i + 1}`}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>
                    {entry.name} {isMe ? '(You)' : ''}
                  </Text>
                  <Text style={styles.muted}>
                    {entry.avgAccuracy}% acc · {entry.avgWpm} WPM · {entry.sessions} sessions
                  </Text>
                </View>
                <Text style={styles.points}>{entry.points}</Text>
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rankWrap: { width: 40, alignItems: 'center' },
  rank: { fontSize: 20, fontWeight: '800', color: colors.text },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  points: { fontSize: 18, fontWeight: '800', color: colors.primary },
  meCard: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  muted: { color: colors.textMuted },
});
