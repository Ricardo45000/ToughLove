import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useAuth } from '@/auth/AuthProvider';
import { useConfig } from '@/config/ConfigProvider';
import { onboardingStep, useExperience } from '@/experience/ExperienceProvider';
import { SETUP_STEPS } from '@/experience/SetupProgress';
import { isAnswerValid, nextQuestionId, orderedQuestions, outcome, remainingSteps, toggleOption, type Answer, type Answers } from '@/experience/onboarding';
import { track } from '@/lib/analytics';
import { AnalyticsSwitch } from '@/ui/AnalyticsSwitch';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { OptionRow } from '@/ui/OptionRow';
import { ProgressBar } from '@/ui/ProgressBar';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { TextField } from '@/ui/TextField';
import { hit, space, usePalette } from '@/ui/theme';
import { t, tc } from '@/i18n';
import { useLanguage } from '@/i18n/LanguageProvider';

/**
 * Fit check: welcome, then the decision-tree questions from remote config.
 * One question per screen, a few big choices each (Hick's + Fitts's laws).
 */
export default function FitCheck() {
  useLanguage();
  const p = usePalette();
  const reduce = useReducedMotion();
  const { config } = useConfig();
  const { state, answer, finishQuestions } = useExperience();
  const { demo, signOut } = useAuth();
  const cfg = config.onboarding;
  const questions = orderedQuestions(cfg);
  const [answers, setAnswers] = useState<Answers>(state.onboarding.answers);
  const [path, setPath] = useState<string[]>([]); // questions shown so far; last = current

  const step = onboardingStep(state);
  if (step !== 'questions') return <Redirect href={`/onboarding/${step === 'done' ? 'paywall' : step}`} />;

  const currentId = path[path.length - 1] ?? null;
  const question = questions.find((q) => q.id === currentId) ?? null;
  const current = question ? answers[question.id] : undefined;
  const questionTotal = path.length + (currentId ? remainingSteps(cfg, nextQuestionId(cfg, currentId, current)) : remainingSteps(cfg, questions[0]?.id ?? null));
  // One bar for the whole of onboarding: questions, then the setup screens.
  const total = questionTotal + SETUP_STEPS.length;
  // Optional and still empty: say "Skip" so it's clear nothing is required.
  const skippable = !!question && question.optional && !(current?.kind === 'text' ? current.text.trim() : current?.ids.length);

  const setAnswer = (a: Answer) => {
    const next = { ...answers, [question!.id]: a };
    setAnswers(next);
    answer(next);
  };

  const goTo = (id: string, index: number) => {
    track('onboarding_step_viewed', { step: id, index, total });
    setPath((prev) => [...prev, id]);
  };

  const onNext = () => {
    if (!question) {
      const first = questions[0];
      if (first) goTo(first.id, 1);
      return;
    }
    const nextId = nextQuestionId(cfg, question.id, current);
    if (nextId) return goTo(nextId, path.length + 1);
    // Only the answers on the path taken count.
    const kept = Object.fromEntries(path.map((id) => [id, answers[id]]).filter(([, a]) => a)) as Answers;
    const res = outcome(cfg, kept);
    finishQuestions(kept, res.result, res.score);
    router.replace(res.result === 'ready' ? '/onboarding/permission' : '/onboarding/not-ready');
  };

  const onBack = () => setPath((prev) => prev.slice(0, -1));
  const canContinue = !question || isAnswerValid(question, current);
  const isLast = !!question && nextQuestionId(cfg, question.id, current) === null;

  return (
    <Screen
      footer={
        <>
          <Button
            label={
              !question
                ? t('fit.start')
                : skippable
                  ? isLast
                    ? t('fit.skipResult')
                    : t('fit.skip')
                  : isLast
                    ? t('fit.result')
                    : t('common.continue')
            }
            onPress={onNext}
            disabled={!canContinue}
          />
          {/* Settings (with Sign out) only opens after onboarding, so offer the way out here. */}
          {!question ? <Button variant="quiet" label={demo ? t('fit.leaveDemo') : t('common.signOut')} onPress={signOut} /> : null}
        </>
      }
    >
      <View style={styles.top}>
        {question ? (
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={8} style={styles.back}>
            <Icon name="back" color={p.ink} />
          </Pressable>
        ) : (
          <View style={styles.back} />
        )}
        <View style={styles.progress}>
          <ProgressBar step={path.length} total={total} />
        </View>
      </View>

      <Animated.View key={currentId ?? 'welcome'} entering={reduce ? undefined : FadeIn.duration(200)} style={styles.body}>
        {!question ? (
          <>
            <Text variant="title" accessibilityRole="header">
              {tc('welcome.title', cfg.welcome.title)}
            </Text>
            <Text muted>{tc('welcome.body', cfg.welcome.body)}</Text>
            <Text muted>
              {questions.length <= 6 ? t('fit.about', { count: Math.max(3, questionTotal) }) : t('fit.few')} {t('fit.noWrong')}
            </Text>
            {/* Asked once, up front, off by default (GDPR). Also in Settings. */}
            <AnalyticsSwitch />
          </>
        ) : (
          <>
            <Text variant="title" accessibilityRole="header">
              {tc(`q.${question.id}.prompt`, question.prompt)}
            </Text>
            {question.helper ? <Text muted>{tc(`q.${question.id}.helper`, question.helper)}</Text> : null}
            {question.kind === 'free_text' ? (
              <TextField
                label={question.optional ? t('fit.answerOptional') : t('fit.answer')}
                value={current?.kind === 'text' ? current.text : ''}
                onChangeText={(text) => setAnswer({ kind: 'text', text: text.slice(0, 2000) })}
                multiline
                style={styles.multiline}
              />
            ) : (
              <View style={styles.options}>
                {question.options.map((o) => {
                  const ids = current?.kind === 'options' ? current.ids : [];
                  return (
                    <OptionRow
                      key={o.id}
                      label={tc(`q.${question.id}.${o.id}`, o.label)}
                      multi={question.kind === 'multi'}
                      selected={ids.includes(o.id)}
                      onPress={() => setAnswer({ kind: 'options', ids: toggleOption(question, ids, o.id) })}
                    />
                  );
                })}
              </View>
            )}
          </>
        )}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  back: { width: hit.minTarget, height: hit.minTarget, alignItems: 'center', justifyContent: 'center', marginLeft: -space.sm },
  progress: { flex: 1, marginRight: hit.minTarget - space.sm },
  body: { gap: space.md },
  options: { gap: space.sm, marginTop: space.sm },
  multiline: { minHeight: 120, paddingTop: space.md, textAlignVertical: 'top' },
});
