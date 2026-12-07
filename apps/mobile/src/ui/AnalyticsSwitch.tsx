import { useEffect, useState } from 'react';
import { getAnalyticsConsent, setAnalyticsConsent } from '@/lib/analytics';
import { SwitchRow } from './SwitchRow';
import { t } from '@/i18n';

/** Opt-in for anonymous usage analytics (GDPR consent). Off until the user turns it on. */
export function AnalyticsSwitch() {
  const [share, setShare] = useState(false);
  useEffect(() => {
    void getAnalyticsConsent().then((v) => setShare(!!v));
  }, []);
  return (
    <SwitchRow
      label={t('analytics.label')}
      detail={t('analytics.detail')}
      value={share}
      onChange={(on) => {
        setShare(on);
        void setAnalyticsConsent(on);
      }}
    />
  );
}
