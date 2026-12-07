import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, TextButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { Body, Caption, ScreenTitle } from '@/components/text';
import { TimeStepper } from '@/components/time-stepper';
import { useProfile } from '@/profile/profile-context';
import { DEFAULT_REMINDER_TIME, type ReminderTime } from '@/reminders/reminder-time';

/**
 * Step 2 of 3: "Want a gentle daily nudge?" (design §2).
 *
 * This is the moment MED-43 means by "a sensible moment". The phone's permission dialog appears
 * only after someone has picked a time and pressed the button — it is the answer to something they
 * just asked for, never an interruption at launch. "Not now" never asks for anything.
 *
 * Unlike the reason in step 1, the reminder is saved here rather than carried to the end: it is a
 * setting on its own, and someone who closes the app after turning it on should still get their
 * nudge. A failure is said out loud and does not block the step — nobody is held up by a
 * notification permission.
 */
export default function ReminderStep() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { saveReminder } = useProfile();
  const params = useLocalSearchParams<{ persona?: string }>();

  const [time, setTime] = useState<ReminderTime>(DEFAULT_REMINDER_TIME);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  function next() {
    router.push({
      pathname: '/trial',
      params: params.persona === undefined ? {} : { persona: params.persona },
    });
  }

  async function turnOn() {
    setProblem(null);
    setBusy(true);
    const failure = await saveReminder(time);
    setBusy(false);
    if (failure === null) next();
    else setProblem(failure);
  }

  return (
    <View className="flex-1 bg-bg-base" style={{ paddingTop: insets.top + 12 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="h-11 flex-row items-center justify-between">
          <Caption className="text-text-muted">Step 2 of 3</Caption>
          <TextButton label="Skip" onPress={next} />
        </View>

        <ScreenTitle className="mt-6">Want a gentle daily nudge?</ScreenTitle>
        <Body className="mt-3 text-text-secondary">
          One quiet notification at the same time each day, from this phone. No streak to keep up,
          and you can change or turn it off in Settings.
        </Body>

        {problem === null ? null : (
          <View className="mt-6">
            <Notice tone="error" message={problem} />
          </View>
        )}

        <View className="mt-8">
          <TimeStepper value={time} onChange={setTime} disabled={busy} />
        </View>

        <View className="mt-8">
          <PrimaryButton label="Turn on reminders" busy={busy} onPress={() => void turnOn()} />
          <TextButton label="Not now" onPress={next} />
        </View>
      </ScrollView>
    </View>
  );
}
