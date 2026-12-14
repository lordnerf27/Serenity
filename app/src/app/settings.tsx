import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Switch,
  Text,
  View,
  type TextInputInstance,
} from 'react-native';

import { useAuth } from '@/auth/auth-context';
import { confirmationProblem, passwordProblem, MIN_PASSWORD_LENGTH } from '@/auth/auth-validate';
import { BackButton } from '@/components/back-button';
import { PrimaryButton, SecondaryButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { ScreenScroll } from '@/components/screen';
import { Caption, ScreenTitle, SectionTitle, Secondary } from '@/components/text';
import { TextField } from '@/components/text-field';
import { TimeStepper } from '@/components/time-stepper';
import { AVATARS } from '@/profile/avatar';
import { displayNameProblem } from '@/profile/display-name';
import { useProfile } from '@/profile/profile-context';
import {
  DEFAULT_REMINDER_TIME,
  reminderTimeLabel,
  type ReminderTime,
} from '@/reminders/reminder-time';
import colors from '@/theme/colors';

/**
 * Settings (MED-44), with the parts that have something behind them.
 *
 * Here: your name, your avatar, the daily reminder, your email, signing out, deleting the account (MED-30), and
 * changing your password. Each is wired to something real today.
 *
 * Not here, and deliberately not as rows that do nothing: the subscription and "restore
 * purchases" (need RevenueCat, MED-67), and Support, Privacy and Terms (need the documents,
 * MED-75).
 */
export default function SettingsScreen() {
  return (
    <ScreenScroll>
      <BackButton />
      <ScreenTitle className="mt-6">Settings</ScreenTitle>

      <View className="mt-8">
        <NameSection />
      </View>
      <View className="mt-10">
        <AvatarSection />
      </View>
      <View className="mt-10">
        <ReminderSection />
      </View>
      <View className="mt-10">
        <AccountSection />
      </View>
      <View className="mt-10">
        <PasswordSection />
      </View>
    </ScreenScroll>
  );
}

/** Your name, as the greeting on Home uses it. */
function NameSection() {
  const { displayName, isLoading, saveDisplayName } = useProfile();

  const [draft, setDraft] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Null draft means "not edited yet", so the field shows the stored name once it arrives rather
  // than being stuck with whatever was there when this screen first rendered.
  const value = draft ?? displayName ?? '';
  const fault = displayNameProblem(value);
  const changed = value.trim() !== (displayName ?? '').trim();

  async function save() {
    setSubmitted(true);
    setProblem(null);
    setSaved(false);
    if (fault !== null) return;

    setBusy(true);
    const failure = await saveDisplayName(value);
    setBusy(false);
    if (failure === null) {
      setDraft(null);
      setSaved(true);
    } else {
      setProblem(failure);
    }
  }

  return (
    <View>
      <SectionTitle>Your name</SectionTitle>
      <Caption className="mb-4 mt-1">Used to greet you on Home. Nobody else sees it.</Caption>

      {problem === null ? null : <Notice tone="error" message={problem} />}
      {saved ? <Notice tone="info" message="Saved." /> : null}

      <TextField
        label="Name"
        kind="name"
        value={value}
        onChangeText={(next) => {
          setDraft(next);
          setSaved(false);
        }}
        problem={submitted ? fault : null}
        returnKeyType="done"
        onSubmitEditing={() => void save()}
        editable={!busy && !isLoading}
      />

      <PrimaryButton
        label="Save"
        busy={busy}
        disabled={!changed || isLoading}
        onPress={() => void save()}
      />
    </View>
  );
}

/**
 * The avatar shown on the You tab: one tap picks and saves it. A grid of the sixteen, the chosen
 * one ringed in the accent colour and announced as selected.
 */
function AvatarSection() {
  const { avatarEmoji, isLoading, saveAvatar } = useProfile();
  const [saving, setSaving] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function pick(emoji: string) {
    if (emoji === avatarEmoji) return;
    setProblem(null);
    setSaving(emoji);
    const failure = await saveAvatar(emoji);
    setSaving(null);
    setProblem(failure);
  }

  return (
    <View>
      <SectionTitle>Your avatar</SectionTitle>
      <Caption className="mb-4 mt-1">Shown beside your name on the You tab.</Caption>

      {problem === null ? null : <Notice tone="error" message={problem} />}

      <View className="flex-row flex-wrap gap-2">
        {AVATARS.map(({ emoji, name }) => {
          const chosen = (saving ?? avatarEmoji) === emoji;
          return (
            <Pressable
              key={emoji}
              className={`h-14 w-14 items-center justify-center rounded-2xl bg-bg-raised active:bg-bg-overlay ${
                chosen ? 'border-2 border-accent' : ''
              }`}
              onPress={() => void pick(emoji)}
              disabled={isLoading || saving !== null}
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ selected: chosen, disabled: isLoading || saving !== null }}
            >
              <Text className="text-[28px] leading-[36px]">{emoji}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * The daily reminder (MED-43), which this phone delivers — no server is involved.
 *
 * The switch reflects what the phone will actually do, not what the account asked for: if the
 * notification permission is refused the switch goes back to off and says why, because a switch
 * that is on and a reminder that never arrives is worse than no switch.
 *
 * The time follows the same shape as the name above it — change it, then save it — so that one
 * tap of the stepper is not one write to the database and one reschedule on the phone.
 */
function ReminderSection() {
  const { reminder, isLoading, saveReminder } = useProfile();

  const [draft, setDraft] = useState<ReminderTime | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const enabled = reminder !== null;
  // Null draft means "not touched", so the stepper shows the saved time once it arrives instead
  // of being stuck with whatever was there when this screen first rendered.
  const time = draft ?? reminder ?? DEFAULT_REMINDER_TIME;
  const timeChanged =
    reminder !== null && (time.hour !== reminder.hour || time.minute !== reminder.minute);

  async function save(next: ReminderTime | null) {
    setProblem(null);
    setBusy(true);
    const failure = await saveReminder(next);
    setBusy(false);
    if (failure === null) setDraft(null);
    else setProblem(failure);
  }

  return (
    <View>
      <SectionTitle>Daily reminder</SectionTitle>
      <Caption className="mb-4 mt-1">
        A gentle nudge at the same time each day, from this phone. Nothing is sent to you by email.
      </Caption>

      {problem === null ? null : <Notice tone="error" message={problem} />}

      <View className="min-h-[56px] flex-row items-center justify-between rounded-2xl bg-bg-raised px-4">
        <Secondary className="text-text-primary">
          {enabled ? reminderTimeLabel(reminder) : 'Off'}
        </Secondary>
        <Switch
          value={enabled}
          disabled={busy || isLoading}
          onValueChange={(on) => void save(on ? time : null)}
          trackColor={{ false: colors.bg.overlay, true: colors.accent.strong }}
          thumbColor={colors.text.primary}
          accessibilityLabel="Daily reminder"
        />
      </View>

      <View className="mt-3">
        <TimeStepper value={time} onChange={setDraft} disabled={busy || isLoading} />
      </View>

      {timeChanged ? (
        <PrimaryButton label="Save time" busy={busy} onPress={() => void save(time)} />
      ) : null}
    </View>
  );
}

/** The email the account is under, the way out, and the way to leave for good. */
function AccountSection() {
  const { session, signOut, deleteAccount } = useAuth();

  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function remove() {
    setProblem(null);
    setBusy(true);
    const failure = await deleteAccount();
    // On success the app has already moved to the welcome screen and this one is gone.
    if (failure !== null) {
      setBusy(false);
      setProblem(failure.message);
    }
  }

  // The system's own dialog: it is what people recognise as "this is serious", its destructive
  // button is styled and announced as such on both platforms, and Cancel is the default.
  function confirmRemove() {
    Alert.alert(
      'Delete your account?',
      'Your account, listening history, favourites, stats and settings will be deleted for good. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: () => void remove() },
      ],
    );
  }

  return (
    <View>
      <SectionTitle>Account</SectionTitle>
      <Secondary className="mb-6 mt-2">{session?.user.email ?? 'Signed in'}</Secondary>
      <SecondaryButton label="Sign out" onPress={() => void signOut()} disabled={busy} />

      <View className="mt-8">
        {problem === null ? null : <Notice tone="error" message={problem} />}
        <Pressable
          className="min-h-[44px] flex-row items-center gap-2"
          onPress={confirmRemove}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Delete account"
          accessibilityHint="Deletes your account and all of its data for good. Asks first."
          accessibilityState={{ disabled: busy, busy }}
        >
          <Secondary className="text-danger">Delete account</Secondary>
          {busy ? <ActivityIndicator size="small" color={colors.danger} /> : null}
        </Pressable>
        <Caption className="mt-1">
          Deletes everything stored about you. Signing out keeps it.
        </Caption>
      </View>
    </View>
  );
}

/** Change the password, for someone who is already signed in. */
function PasswordSection() {
  const { changePassword } = useAuth();
  const confirmRef = useRef<TextInputInstance>(null);

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);

  const passwordFault = passwordProblem(password);
  const confirmationFault = confirmationProblem(password, confirmation);

  async function save() {
    setSubmitted(true);
    setProblem(null);
    setChanged(false);
    if (passwordFault !== null || confirmationFault !== null) return;

    setBusy(true);
    const failure = await changePassword(password);
    setBusy(false);
    if (failure === null) {
      setPassword('');
      setConfirmation('');
      setSubmitted(false);
      setChanged(true);
    } else {
      setProblem(failure.message);
    }
  }

  return (
    <View>
      <SectionTitle>Change your password</SectionTitle>
      <Caption className="mb-4 mt-1">
        You stay signed in on this phone. Other devices keep their session until it expires.
      </Caption>

      {problem === null ? null : <Notice tone="error" message={problem} />}
      {changed ? <Notice tone="info" message="Your password has been changed." /> : null}

      <TextField
        label="New password"
        kind="new-password"
        value={password}
        onChangeText={setPassword}
        problem={submitted ? passwordFault : null}
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
        editable={!busy}
      />
      <TextField
        ref={confirmRef}
        label="New password again"
        kind="new-password"
        value={confirmation}
        onChangeText={setConfirmation}
        problem={submitted ? confirmationFault : null}
        returnKeyType="done"
        onSubmitEditing={() => void save()}
        editable={!busy}
      />

      <PrimaryButton
        label="Change password"
        busy={busy}
        disabled={password.length === 0 && confirmation.length === 0}
        onPress={() => void save()}
      />
    </View>
  );
}
