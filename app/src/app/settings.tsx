import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { useAuth } from '@/auth/auth-context';
import { confirmationProblem, passwordProblem, MIN_PASSWORD_LENGTH } from '@/auth/auth-validate';
import { BackButton } from '@/components/back-button';
import { PrimaryButton, SecondaryButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { ScreenScroll } from '@/components/screen';
import { Caption, ScreenTitle, SectionTitle, Secondary } from '@/components/text';
import { TextField } from '@/components/text-field';
import { displayNameProblem } from '@/profile/display-name';
import { useProfile } from '@/profile/profile-context';

/**
 * Settings (MED-44), with the parts that have something behind them.
 *
 * Here: your name, your email, changing your password, and signing out. Each is wired to
 * something real today.
 *
 * Not here, and deliberately not as rows that do nothing: the daily reminder (needs the
 * notifications, MED-43), the subscription and "restore purchases" (need RevenueCat, MED-67),
 * Support, Privacy and Terms (need the documents, MED-75), and "delete account", which needs the
 * backend that actually deletes the data (MED-30) — a delete button that does not delete is the
 * worst possible thing to put on this screen.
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

/** The email the account is under, and the way out. */
function AccountSection() {
  const { session, signOut } = useAuth();

  return (
    <View>
      <SectionTitle>Account</SectionTitle>
      <Secondary className="mb-6 mt-2">{session?.user.email ?? 'Signed in'}</Secondary>
      <SecondaryButton label="Sign out" onPress={() => void signOut()} />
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
