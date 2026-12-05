import { router } from 'expo-router';
import { LimitEditor } from '@/experience/LimitEditor';

export default function EditLimits() {
  return <LimitEditor editing onSaved={(from) => from === 'now' && setTimeout(() => router.back(), 700)} />;
}
