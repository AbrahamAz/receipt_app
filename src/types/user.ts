export type SubscriptionTier = 'free' | 'pro';

export interface Profile {
  id: string;
  display_name?: string;
  avatar_url?: string;
  username?: string;
  subscription: SubscriptionTier;
  stripe_customer?: string;
  created_at?: string;
}
