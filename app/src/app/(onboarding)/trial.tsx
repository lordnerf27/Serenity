import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, TextButton } from '@/components/button';
import { PlanOption } from '@/components/plan-option';
import { Body, Caption, ScreenTitle } from '@/components/text';
import { useOnboarding } from '@/onboarding/onboarding-context';
import { asPersona } from '@/onboarding/personas';
import {
  BENEFITS,
  DEFAULT_PLAN,
  PLANS,
  PRICES_ARE_PLACEHOLDERS,
  TRIAL_DAYS,
  trialFootnote,
  type PlanId,
} from '@/paywall/plans';

/**
 * Step 2 of 2: the trial offer — the paywall in its onboarding form (MED-42, design §2).
 *
 * Both buttons finish onboarding and open the app, because today they do the same thing: there is
 * no billing yet (MED-67), and every track is free until there is. When RevenueCat is wired up,
 * "Start your free week" becomes a purchase and only "Maybe later" lands straight on Home — the
 * screen does not have to change shape for that.
 *
 * Deliberately absent until there is something real behind them: "Restore purchases" (nothing to
 * restore without billing) and the Terms and Privacy links (no documents yet, MED-75). Apple
 * requires all three on the paywall that ships, and they go in with MED-67 and MED-75.
 */
export default function TrialStep() {
  const insets = useSafeAreaInsets();
  const { complete } = useOnboarding();
  const params = useLocalSearchParams<{ persona?: string }>();
  const persona = asPersona(params.persona);

  const [plan, setPlan] = useState<PlanId>(DEFAULT_PLAN);
  const [busy, setBusy] = useState(false);

  // The answers are written here, at the end of the flow. Finishing is what swaps the navigator
  // over to the tabs, so there is nothing to navigate to by hand.
  async function finish() {
    setBusy(true);
    await complete(persona);
  }

  return (
    <View className="flex-1 bg-bg-base" style={{ paddingTop: insets.top + 12 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="h-11 justify-center">
          <Caption className="text-text-muted">Step 2 of 2</Caption>
        </View>

        <ScreenTitle className="mt-6">Try everything free for {TRIAL_DAYS} days</ScreenTitle>

        <View className="mt-6">
          {BENEFITS.map((benefit) => (
            <Body key={benefit} className="mb-2 text-text-secondary">
              ✓ {benefit}
            </Body>
          ))}
        </View>

        <View className="mt-8" accessibilityRole="radiogroup">
          {PLANS.map((option) => (
            <PlanOption
              key={option.id}
              plan={option}
              selected={plan === option.id}
              onSelect={() => setPlan(option.id)}
            />
          ))}
        </View>

        <View className="mt-4">
          <PrimaryButton label="Start your free week" busy={busy} onPress={() => void finish()} />
        </View>

        <Caption className="mt-4 text-text-muted">{trialFootnote(plan)}</Caption>
        {PRICES_ARE_PLACEHOLDERS ? (
          <Caption className="mt-2 text-warm">
            The prices above are examples. The real ones come from the App Store and Google Play
            once payments are connected.
          </Caption>
        ) : null}

        <View className="mt-4 items-center">
          <TextButton label="Maybe later" onPress={() => void finish()} />
        </View>
      </ScrollView>
    </View>
  );
}
