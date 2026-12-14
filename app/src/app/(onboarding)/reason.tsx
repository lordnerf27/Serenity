import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, TextButton } from '@/components/button';
import { Body, Caption, ScreenTitle } from '@/components/text';
import type { Persona } from '@/data/catalog';
import { PERSONA_CHOICES } from '@/onboarding/personas';

/**
 * Step 1 of 3: "What brings you here?" (design §2).
 *
 * One answer, and skipping is allowed — the only thing the answer does is decide which theme Home
 * leads with, so refusing to answer costs the person nothing and must not block them.
 *
 * The answer is not saved here. It is carried through the remaining steps and written once, at
 * the end, so someone who closes the app mid-flow is asked again rather than left half-onboarded.
 * The reminder in step 2 is the exception, and says why.
 */
export default function ReasonStep() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [chosen, setChosen] = useState<Persona | null>(null);

  function next(persona: Persona | null) {
    router.push({
      pathname: '/reminder',
      params: persona === null ? {} : { persona },
    });
  }

  return (
    <View className="flex-1 bg-bg-base" style={{ paddingTop: insets.top + 12 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="h-11 flex-row items-center justify-between">
          <Caption className="text-text-muted">Step 1 of 3</Caption>
          <TextButton label="Skip" onPress={() => next(null)} />
        </View>

        <ScreenTitle className="mt-6">What brings you here?</ScreenTitle>
        <Body className="mt-3 text-text-secondary">
          Pick one. It only decides what we put first, and you can change it later.
        </Body>

        <View className="mt-8">
          {PERSONA_CHOICES.map((choice) => {
            const selected = chosen === choice.persona;
            return (
              <Pressable
                key={choice.persona}
                className={`mb-3 min-h-[60px] flex-row items-center gap-4 rounded-2xl p-4 active:bg-bg-overlay ${
                  selected ? 'border border-accent bg-bg-overlay' : 'bg-bg-raised'
                }`}
                onPress={() => setChosen(choice.persona)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={choice.label}
              >
                <Body>{choice.emoji}</Body>
                <Body className="flex-1">{choice.label}</Body>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-4">
          <PrimaryButton label="Next" disabled={chosen === null} onPress={() => next(chosen)} />
        </View>
      </ScrollView>
    </View>
  );
}
