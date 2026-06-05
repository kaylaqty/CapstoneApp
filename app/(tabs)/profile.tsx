import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Button, Card } from '../../src/components/ui';
import { colors, radius, roleColors, spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { isCloudEnabled, isOnline, pendingCount, syncNow } from '../../src/services/syncService';
import { titleCase } from '../../src/utils/helpers';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [pending, setPending] = useState(0);
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const refresh = useCallback(() => {
    pendingCount().then(setPending);
    setOnline(isOnline());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function handleSync() {
    setSyncing(true);
    const res = await syncNow();
    setSyncing(false);
    setLastSync(new Date().toLocaleTimeString());
    refresh();
    const msg = !res.online
      ? 'You are offline. Data will sync when you reconnect.'
      : `Synced ${res.synced} record(s) to the ${res.cloud ? 'cloud' : 'local store'}.`;
    if (Platform.OS === 'web') {
      // Alert on web only shows console; use a simple state message instead.
      setLastSync(`${new Date().toLocaleTimeString()} — ${msg}`);
    } else {
      Alert.alert('Sync', msg);
    }
  }

  function confirmLogout() {
    if (Platform.OS === 'web') {
      logout();
    } else {
      Alert.alert('Sign out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => logout() },
      ]);
    }
  }

  if (!user) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={{ alignItems: 'center' }}>
        <View style={[styles.avatar, { backgroundColor: roleColors[user.role] + '22' }]}>
          <Text style={[styles.avatarText, { color: roleColors[user.role] }]}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={{ marginTop: spacing.sm }}>
          <Badge text={titleCase(user.role)} color={roleColors[user.role]} />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Offline-Online Sync</Text>
        <View style={styles.syncRow}>
          <Ionicons
            name={online ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={22}
            color={online ? colors.success : colors.warning}
          />
          <Text style={styles.syncStatus}>
            {online ? 'Online' : 'Offline'} · {isCloudEnabled() ? 'Cloud enabled' : 'Local mode'}
          </Text>
        </View>
        <Text style={styles.muted}>{pending} record(s) pending sync</Text>
        {lastSync && <Text style={styles.muted}>{lastSync}</Text>}
        <View style={{ height: spacing.md }} />
        <Button title="Sync Now" onPress={handleSync} loading={syncing} disabled={pending === 0} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.muted}>
          AI-Powered Reading Tutor — a hybrid offline-online system that listens to you read,
          scores your accuracy and speed, and adapts to help you improve.
        </Text>
      </Card>

      <Button title="Sign Out" variant="danger" onPress={confirmLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { fontSize: 32, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
  email: { color: colors.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  syncStatus: { fontWeight: '700', color: colors.text },
  muted: { color: colors.textMuted, lineHeight: 20 },
});
