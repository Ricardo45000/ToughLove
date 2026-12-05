import { useConfig } from '@/config/ConfigProvider';
import { ProgressBar } from '@/ui/ProgressBar';
import { useExperience } from './ExperienceProvider';
import { answeredPath } from './onboarding';

/** Screens after the questions. One bar runs across all of onboarding, so it never "starts over". */
export const SETUP_STEPS = ['permission', 'limits', 'goals', 'paywall'] as const;
export type SetupStep = (typeof SETUP_STEPS)[number];

/** Progress across the whole of onboarding: the questions answered, then the setup screens. */
export function SetupProgress({ step }: { step: SetupStep }) {
  const { config } = useConfig();
  const { state } = useExperience();
  const questions = answeredPath(config.onboarding, state.onboarding.answers).length;
  return <ProgressBar step={questions + SETUP_STEPS.indexOf(step) + 1} total={questions + SETUP_STEPS.length} />;
}
