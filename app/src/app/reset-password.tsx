import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { useAuth } from '@/auth/auth-context';
import { confirmationProblem, passwordProblem, MIN_PASSWORD_LENGTH } from '@/auth/auth-validate';
import { AuthScreen } from '@/components/auth-screen';
import { PrimaryButton, TextButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { TextField } from '@/components/text-field';

/**
 * Set a new password, reached by opening the link in a reset email.
 *
 * It lives outside the `(auth)` group because the link *signs you in* — Supabase's recovery token
 * is a real session — so by the time this screen appears the person is authenticated but has not
 * yet changed the thing they came to change. The root layout keeps them here until they have.
 *
 * A link that has expired or been used already arrives with no session. That is this screen too,
 * with the explanation and a way back, rather than a dead end.
 */
export default function ResetPasswordScreen() {
  const { session, changePassword, signOut } = useAuth();
  const confirmRef = useRef<TextInputInstance>(null);

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const passwordFault = passwordProblem(password);
  const confirmationFault = confirmationProblem(password, confirmation);

  async function attempt() {
    setSubmitted(true);
    setProblem(null);
    if (passwordFault !== null || confirmationFault !== null) return;

    setBusy(true);
    const failure = await changePassword(password);
    setBusy(false);
    // On success the context clears `resettingPassword`, which hands the app back to the tabs.
    if (failure !== null) {
      setProblem(failure.message);
    }
  }

  if (session === null) {
    return (
      <AuthScreen title="That link has expired" canGoBack={false}>
        <Notice
          tone="error"
          message="A reset link works once, and only for an hour. Ask for a new one and open it straight away."
        />
        <View className="mt-2">
          <PrimaryButton label="Back to sign in" onPress={() => void signOut()} />
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Set a new password"
      intro="Choose something you have not used here before."
      canGoBack={false}
    >
      {problem === null ? null : <Notice tone="error" message={problem} />}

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
        returnKeyType="go"
        onSubmitEditing={() => void attempt()}
        editable={!busy}
      />

      <PrimaryButton label="Save the new password" busy={busy} onPress={() => void attempt()} />

      <View className="mt-4 items-center">
        <TextButton label="Cancel and sign out" onPress={() => void signOut()} />
      </View>
    </AuthScreen>
  );
}
