import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge } from '../../src/components/ui';
import { colors, radius, spacing } from '../../src/constants/theme';
import { ReadingLevel, ReadingMaterial } from '../../src/models/types';
import { getMaterials } from '../../src/services/dataService';

const LEVELS: (ReadingLevel | 'all')[] = ['all', 'beginner', 'intermediate', 'advanced'];

const levelColor: Record<ReadingLevel, string> = {
  beginner: colors.success,
  intermediate: colors.accent,
  advanced: colors.danger,
};

export default function ReadingListScreen() {
  const router = useRouter();
  const [materials, setMaterials] = useState<ReadingMaterial[]>([]);
  const [filter, setFilter] = useState<ReadingLevel | 'all'>('all');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getMaterials().then((m) => {
        if (active) setMaterials(m);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const shown = filter === 'all' ? materials : materials.filter((m) => m.level === filter);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Choose a Reading</Text>
      <Text style={styles.sub}>Read aloud and let the AI score your accuracy and speed.</Text>

      <View style={styles.filterRow}>
        {LEVELS.map((l) => (
          <TouchableOpacity
            key={l}
            style={[styles.filterChip, filter === l && styles.filterChipActive]}
            onPress={() => setFilter(l)}
          >
            <Text style={[styles.filterText, filter === l && styles.filterTextActive]}>
              {l === 'all' ? 'All' : l.charAt(0).toUpperCase() + l.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {shown.map((m) => (
        <TouchableOpacity
          key={m.id}
          style={styles.card}
          onPress={() => router.push(`/reading/${m.id}`)}
          activeOpacity={0.85}
        >
          <View style={styles.cardIcon}>
            <Ionicons name="book-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{m.title}</Text>
            <Text style={styles.cardMeta}>
              {m.category} · {m.wordCount} words
            </Text>
            <View style={{ marginTop: spacing.sm, flexDirection: 'row' }}>
              <Badge text={m.level} color={levelColor[m.level]} />
            </View>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.lg },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontWeight: '700', color: colors.textMuted },
  filterTextActive: { color: colors.white },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  cardMeta: { color: colors.textMuted, marginTop: 2 },
});
