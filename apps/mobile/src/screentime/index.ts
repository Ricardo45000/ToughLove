import { createMockScreenTime } from './mock';
import type { ScreenTimeModule } from './types';

export * from './types';

/**
 * Resolves the platform implementation. Native modules are wired in M2 (iOS)
 * and M3 (Android); until then every platform uses the mock.
 */
export const ScreenTime: ScreenTimeModule = createMockScreenTime();
