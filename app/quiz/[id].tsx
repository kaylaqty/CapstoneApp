import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button, Card, StatCard } from '../../src/components/ui';
import { colors, radius, spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { Quiz } from '../../src/models/types';
import { addQuizResult, getMaterial, getQuizForMaterial } from '../../src/services/dataService';
import { accuracyColor } from '../../src/utils/helpers';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState<Quiz | undefined>(undefined);
  const [title, setTitle] = useState('Quiz');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!id) return;
    setQuiz(getQuizForMaterial(id));
    getMaterial(id).then((m) => m && setTitle(m.title));
  }, [id]);

  if (!quiz) {
    return (
      <>
        <Stack.Screen options={{ title: 'Quiz' }} />
        <View style={styles.center}>
          <Text style={styles.muted}>No quiz is available for this reading yet.</Text>
          <View style={{ height: spacing.md }} />
          <Button title="Go Back" variant="secondary" onPress={() => router.back()} />
        </View>
      </>
    );
  }

  const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);

  async function submit() {
    if (!quiz || !user) return;
    const correct = quiz.questions.reduce(
      (s, q) => s + (answers[q.id] === q.answerIndex ? 1 : 0),
      0
    );
    setScore(correct);
    setSubmitted(true);
    await addQuizResult({
      userId: user.id,
      quizId: quiz.id,
      materialId: quiz.materialId,
      score: correct,
      total: quiz.questions.length,
    });
  }

  const pct = Math.round((score / quiz.questions.length) * 100);

  return (
    <>
      <Stack.Screen options={{ title: `Quiz · ${title}` }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        {submitted && (
          <View style={styles.statRow}>
            <StatCard label="Score" value={`${score}/${quiz.questions.length}`} color={accuracyColor(pct)} />
            <StatCard label="Percentage" value={pct} suffix="%" color={accuracyColor(pct)} />
          </View>
        )}

        {quiz.questions.map((q, qi) => (
          <Card key={q.id}>
            <Text style={styles.prompt}>
              {qi + 1}. {q.prompt}
            </Text>
            {q.options.map((opt, oi) => {
              const selected = answers[q.id] === oi;
              const isCorrect = q.answerIndex === oi;
              let optStyle = styles.option;
              let txtStyle = styles.optionText;
              if (submitted) {
                if (isCorrect) {
                  optStyle = { ...styles.option, ...styles.optionCorrect };
                  txtStyle = { ...styles.optionText, ...styles.optionTextStrong };
                } else if (selected) {
                  optStyle = { ...styles.option, ...styles.optionWrong };
                  txtStyle = { ...styles.optionText, ...styles.optionTextStrong };
                }
              } else if (selected) {
                optStyle = { ...styles.option, ...styles.optionSelected };
              }
              return (
                <TouchableOpacity
                  key={oi}
                  style={optStyle}
                  disabled={submitted}
                  onPress={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                >
                  <Text style={txtStyle}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </Card>
        ))}

        {!submitted ? (
          <Button title="Submit Answers" onPress={submit} disabled={!allAnswered} />
        ) : (
          <>
            <Button title="Back to Reading" onPress={() => router.push('/(tabs)/reading')} />
            <View style={{ height: spacing.sm }} />
            <Button title="View Progress" variant="secondary" onPress={() => router.push('/(tabs)/progress')} />
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: spacing.xl },
  prompt: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  option: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.white,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  optionCorrect: { borderColor: colors.success, backgroundColor: colors.successLight },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerLight },
  optionText: { fontSize: 15, color: colors.text },
  optionTextStrong: { fontWeight: '700' },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  muted: { color: colors.textMuted, textAlign: 'center' },
});
