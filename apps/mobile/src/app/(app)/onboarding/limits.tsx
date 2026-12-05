import { router } from 'expo-router';
import { LimitEditor } from '@/experience/LimitEditor';

export default function OnboardingLimits() {
  return <LimitEditor editing={false} onSaved={() => setTimeout(() => router.push('/onboarding/goals'), 600)} />;
}
