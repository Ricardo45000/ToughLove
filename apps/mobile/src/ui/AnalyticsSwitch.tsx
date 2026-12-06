import { useEffect, useState } from 'react';
import { getAnalyticsConsent, setAnalyticsConsent } from '@/lib/analytics';
import { SwitchRow } from './SwitchRow';

/** Opt-in for anonymous usage analytics (GDPR consent). Off until the user turns it on. */
export function AnalyticsSwitch() {
  const [share, setShare] = useState(false);
  useEffect(() => {
    void getAnalyticsConsent().then((v) => setShare(!!v));
  }, []);
  return (
    <SwitchRow
      label="Share anonymous usage"
      detail="Which screens you reach and which plan you pick, to improve ToughLove. Never your email, your answers or your minutes. Off unless you turn it on."
      value={share}
      onChange={(on) => {
        setShare(on);
        void setAnalyticsConsent(on);
      }}
    />
  );
}
