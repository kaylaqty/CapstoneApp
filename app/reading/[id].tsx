import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button, Card, StatCard } from '../../src/components/ui';
import { colors, radius, spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import {
  isSpeechRecognitionSupported,
  SttSession,
  startSpeechToText,
  tts,
} from '../../src/engine/speech';
import { evaluateReading } from '../../src/engine/readingEngine';
import { ReadingEvaluation, ReadingMaterial } from '../../src/models/types';
import { addProgress, getMaterial } from '../../src/services/dataService';
import { accuracyColor } from '../../src/utils/helpers';

type Phase = 'idle' | 'recording' | 'done';

export default function ReadingSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [material, setMaterial] = useState<ReadingMaterial | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<ReadingEvaluation | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState(false);

  const sttRef = useRef<SttSession | null>(null);
  const startRef = useRef<number>(0);
  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    if (id) getMaterial(id).then((m) => setMaterial(m ?? null));
    return () => {
      sttRef.current?.stop();
      tts.stop();
    };
  }, [id]);

  function handleListen() {
    if (!material) return;
    setSpeaking(true);
    tts.speak(material.text, { onDone: () => setSpeaking(false) });
  }

  function handleStart() {
    setRecError(null);
    setTranscript('');
    setResult(null);
    setManualMode(false);
    setPhase('recording');
    startRef.current = Date.now();
    if (supported) {
      sttRef.current = startSpeechToText({
        onTranscript: setTranscript,
        onError: (msg) => setRecError(msg),
      });
    }
  }

  async function handleStop() {
    sttRef.current?.stop();
    sttRef.current = null;
    const durationSec = Math.max((Date.now() - startRef.current) / 1000, 1);
    finishSession(durationSec);
  }

  async function finishSession(durationSec: number) {
    if (!material || !user) return;
    const evaluation = evaluateReading({
      originalText: material.text,
      spokenText: transcript,
      durationSec,
      level: material.level,
    });
    setResult(evaluation);
    setPhase('done');
    await addProgress({
      userId: user.id,
      materialId: material.id,
      materialTitle: material.title,
      accuracy: evaluation.accuracy,
      wpm: evaluation.wpm,
      durationSec: evaluation.durationSec,
    });
  }

  function reset() {
    setPhase('idle');
    setTranscript('');
    setResult(null);
    setRecError(null);
  }

  if (!material) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Loading reading…</Text>
      </View>
    );
  }

  const missedSet = new Set((result?.mispronounced ?? []).map((w) => w.toLowerCase()));

  return (
    <>
      <Stack.Screen options={{ title: material.title }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Card>
          <Text style={styles.passage}>
            {phase === 'done'
              ? material.text.split(/(\s+)/).map((tok, i) => {
                  const clean = tok.toLowerCase().replace(/[^a-z0-9']/g, '');
                  const missed = clean.length > 0 && missedSet.has(clean);
                  return (
                    <Text key={i} style={missed ? styles.missedWord : undefined}>
                      {tok}
                    </Text>
                  );
                })
              : material.text}
          </Text>
        </Card>

        {phase !== 'done' && (
          <Button
            title={speaking ? 'Playing…' : '🔊 Listen to the passage'}
            variant="secondary"
            onPress={handleListen}
            disabled={speaking || phase === 'recording'}
          />
        )}

        <View style={{ height: spacing.md }} />

        {phase === 'idle' && (
          <Button title="🎤 Start Reading" onPress={handleStart} />
        )}

        {phase === 'recording' && (
          <>
            <View style={styles.recordingBanner}>
              <Ionicons name="mic" size={20} color={colors.danger} />
              <Text style={styles.recordingText}>Recording… read the passage aloud</Text>
            </View>
            {supported && !manualMode ? (
              <Card>
                <Text style={styles.label}>Live transcript</Text>
                <Text style={styles.transcript}>{transcript || '…'}</Text>
                <TouchableOpacity onPress={() => setManualMode(true)}>
                  <Text style={styles.linkText}>✏️ Type instead</Text>
                </TouchableOpacity>
              </Card>
            ) : (
              <Card>
                <Text style={styles.label}>
                  {supported ? 'Type what you read' : "Speech recognition isn't available here."}
                </Text>
                <Text style={styles.muted}>Type or paste what you read so the AI can score it:</Text>
                <TextInput
                  style={styles.input}
                  multiline
                  placeholder="Type the words you read aloud…"
                  placeholderTextColor={colors.textMuted}
                  value={transcript}
                  onChangeText={setTranscript}
                />
              </Card>
            )}
            {recError && <Text style={styles.error}>{recError}</Text>}
            <Button title="⏹ Stop & Get Score" variant="danger" onPress={handleStop} />
          </>
        )}

        {phase === 'done' && result && (
          <>
            <View style={styles.statRow}>
              <StatCard label="Accuracy" value={result.accuracy} suffix="%" color={accuracyColor(result.accuracy)} />
              <StatCard label="WPM" value={result.wpm} color={colors.primary} />
              <StatCard label="Correct" value={`${result.correctWords}/${result.totalWords}`} color={colors.success} />
            </View>

            <Card style={styles.feedbackCard}>
              <Text style={styles.feedbackTitle}>💬 Feedback</Text>
              <Text style={styles.feedbackText}>{result.feedback}</Text>
            </Card>

            <Card style={styles.recCard}>
              <Text style={styles.recTitle}>🎯 Recommendation</Text>
              <Text style={styles.feedbackText}>{result.recommendation}</Text>
            </Card>

            {result.mispronounced.length > 0 && (
              <Card>
                <Text style={styles.label}>Words to practice</Text>
                <View style={styles.wordWrap}>
                  {result.mispronounced.map((w, i) => (
                    <View key={i} style={styles.wordChip}>
                      <Text style={styles.wordChipText}>{w}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            )}

            <Button title="📝 Take the Quiz" onPress={() => router.push(`/quiz/${material.id}`)} />
            <View style={{ height: spacing.sm }} />
            <Button title="🔁 Read Again" variant="secondary" onPress={reset} />
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  passage: { fontSize: 20, lineHeight: 32, color: colors.text },
  missedWord: { backgroundColor: colors.dangerLight, color: colors.danger, fontWeight: '700' },
  recordingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  recordingText: { color: colors.danger, fontWeight: '700' },
  label: { fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  transcript: { color: colors.textMuted, fontSize: 16, lineHeight: 24, minHeight: 48 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 90,
    marginTop: spacing.sm,
    textAlignVertical: 'top',
    color: colors.text,
  },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  feedbackCard: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  feedbackTitle: { fontWeight: '800', color: colors.primaryDark, marginBottom: spacing.xs, fontSize: 16 },
  recCard: { backgroundColor: colors.successLight, borderColor: colors.success },
  recTitle: { fontWeight: '800', color: colors.success, marginBottom: spacing.xs, fontSize: 16 },
  feedbackText: { color: colors.text, lineHeight: 22, fontSize: 15 },
  wordWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  wordChip: {
    backgroundColor: colors.dangerLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  wordChipText: { color: colors.danger, fontWeight: '700' },
  muted: { color: colors.textMuted },
  linkText: { color: colors.primary, fontWeight: '700', marginTop: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.sm, fontWeight: '600' },
});
