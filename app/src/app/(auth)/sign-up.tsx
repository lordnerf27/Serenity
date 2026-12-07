import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { useAuth } from '@/auth/auth-context';
import {
  confirmationProblem,
  emailProblem,
  passwordProblem,
  MIN_PASSWORD_LENGTH,
} from '@/auth/auth-validate';
import { AuthScreen } from '@/components/auth-screen';
import { PrimaryButton, TextButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { Caption } from '@/components/text';
import { TextField } from '@/components/text-field';

/**
 * Create an account with an email and password.
 *
 * Two password boxes rather than a "show password" eye: a typo in a password you cannot see is
 * the one mistake that locks you out of a brand-new account, and the phone's own password manager
 * (which `kind="new-password"` invites) fills both.
 *
 * When the Supabase project has email confirmation on, a successful sign-up does *not* sign you
 * in — it leaves the account waiting for the link. That case is a message on this screen, not a
 * silent nothing-happened.
 */
export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const emailFault = emailProblem(email);
  const passwordFault = passwordProblem(password);
  const confirmationFault = confirmationProblem(password, confirmation);

  async function attempt() {
    setSubmitted(true);
    setProblem(null);
    if (emailFault !== null || passwordFault !== null || confirmationFault !== null) return;

    setBusy(true);
    const { problem: failure, needsConfirmation } = await signUp(email, password);
    setBusy(false);
    if (failure !== null) {
      setProblem(failure.message);
      return;
    }
    // On success without confirmation the session arrives and the root guard moves the app, so
    // this only ever shows in the confirmation case.
    setAwaitingConfirmation(needsConfirmation);
  }

  if (awaitingConfirmation) {
    return (
      <AuthScreen
        title="Check your email"
        intro={`We sent a confirmation link to ${email.trim()}. Open it on this phone and you will be signed in.`}
      >
        <Notice
          tone="info"
          message="Nothing yet? It can take a minute, and it sometimes lands in spam."
        />
        <View className="mt-2 items-center">
          <TextButton
            label="Use a different email"
            onPress={() => setAwaitingConfirmation(false)}
          />
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Create your account" intro="Your progress and favourites are kept to it.">
      {problem === null ? null : <Notice tone="error" message={problem} />}

      <TextField
        label="Email"
        kind="email"
        value={email}
        onChangeText={setEmail}
        problem={submitted ? emailFault : null}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        editable={!busy}
      />
      <TextField
        ref={passwordRef}
        label="Password"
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
        label="Password again"
        kind="new-password"
        value={confirmation}
        onChangeText={setConfirmation}
        problem={submitted ? confirmationFault : null}
        returnKeyType="go"
        onSubmitEditing={() => void attempt()}
        editable={!busy}
      />

      <PrimaryButton label="Create account" busy={busy} onPress={() => void attempt()} />

      <Caption className="mt-4 text-text-muted">
        Serenity is for relaxation and focus. It is not medical advice or treatment.
      </Caption>

      <View className="mt-2 items-center">
        <TextButton label="I already have an account" onPress={() => router.replace('/sign-in')} />
      </View>
    </AuthScreen>
  );
}
