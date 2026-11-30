/**
 * Hand-maintained to match supabase/migrations. Regenerate with:
 *   npx supabase gen types typescript --local > apps/mobile/src/lib/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type OnboardingStatus = 'not_started' | 'in_progress' | 'not_ready' | 'completed';
type PlanId = 'none' | 'days90' | 'annual' | 'lifetime';
type EntitlementState = 'none' | 'trial' | 'active' | 'billing_retry' | 'expired';
type PurchaseType = 'subscription' | 'extra_time' | 'lifetime';
type GoalCategory = 'sleep' | 'fitness' | 'family' | 'hobbies' | 'reading' | 'other';

type Table<Row, Insert, Update> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      users: Table<
        { id: string; email: string | null; created_at: string; country: string | null; onboarding_status: OnboardingStatus },
        { id: string; email?: string | null; country?: string | null; onboarding_status?: OnboardingStatus },
        { country?: string | null; onboarding_status?: OnboardingStatus }
      >;
      profiles: Table<
        {
          user_id: string;
          age_verified: boolean;
          age_verified_at: string | null;
          plan: PlanId;
          trial_ends_at: string | null;
          entitlement: EntitlementState;
          contact_consent: boolean;
          check_back_at: string | null;
          updated_at: string;
        },
        { user_id: string },
        { age_verified?: boolean; contact_consent?: boolean; check_back_at?: string | null }
      >;
      onboarding_answers: Table<
        { id: number; user_id: string; question_id: string; answer: Json; is_free_text: boolean; config_variant: string | null; created_at: string },
        { user_id: string; question_id: string; answer: Json; is_free_text?: boolean; config_variant?: string | null },
        { answer?: Json; is_free_text?: boolean; config_variant?: string | null }
      >;
      goals: Table<
        { id: number; user_id: string; category: GoalCategory; free_text: string | null; priority: number | null; created_at: string },
        { user_id: string; category: GoalCategory; free_text?: string | null; priority?: number | null },
        { free_text?: string | null; priority?: number | null }
      >;
      app_limits: Table<
        { id: number; user_id: string; app_id: string; daily_limit_minutes: number; group_key: string | null; reset_policy: Json; updated_at: string },
        { user_id: string; app_id: string; daily_limit_minutes: number; group_key?: string | null; reset_policy?: Json },
        { daily_limit_minutes?: number; group_key?: string | null; reset_policy?: Json }
      >;
      usage_events: Table<
        { id: number; user_id: string; app_id: string; date: string; minutes_used: number; updated_at: string },
        { user_id: string; app_id: string; date: string; minutes_used: number },
        { minutes_used?: number }
      >;
      purchases: Table<
        {
          id: number;
          user_id: string;
          product_id: string;
          type: PurchaseType;
          revenuecat_event_id: string;
          minutes_granted: number | null;
          app_id: string | null;
          purchased_at: string;
          created_at: string;
        },
        never,
        never
      >;
      app_config: Table<
        { id: number; variant: string; schema_version: number; overrides: Json; is_active: boolean; updated_at: string },
        never,
        never
      >;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      onboarding_status: OnboardingStatus;
      plan_id: PlanId;
      entitlement_state: EntitlementState;
      purchase_type: PurchaseType;
      goal_category: GoalCategory;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
