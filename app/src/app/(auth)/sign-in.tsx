import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { useAuth } from '@/auth/auth-context';
import { emailProblem, passwordProblem } from '@/auth/auth-validate';
import { PrimaryButton, TextButton } from '@/components/button';
import { AuthScreen } from '@/components/auth-screen';
import { Notice } from '@/components/notice';
import { TextField } from '@/components/text-field';

/**
 * Sign in with an email and password.
 *
 * Field errors appear only after the first attempt, not while typing: marking an address invalid
 * at "ibrahim@" is correct and useless. After that they update live, so the message goes away as
 * the problem is fixed.
 *
 * There is no "signed in" navigation here. The session changing is what moves the app — the root
 * layout's guard swaps the whole stack — so this screen cannot leave someone on a form that has
 * already succeeded.
 */
export default function SignInScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const emailFault = emailProblem(email);
  const passwordFault = passwordProblem(password);

  async function attempt() {
    setSubmitted(true);
    setProblem(null);
    if (emailFault !== null || passwordFault !== null) return;

    setBusy(true);
    const failure = await signIn(email, password);
    setBusy(false);
    if (failure !== null) {
      setProblem(failure.message);
    }
  }

  return (
    <AuthScreen title="Welcome back" intro="Sign in to pick up where you left off.">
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
        kind="current-password"
        value={password}
        onChangeText={setPassword}
        problem={submitted ? passwordFault : null}
        returnKeyType="go"
        onSubmitEditing={() => void attempt()}
        editable={!busy}
      />

      <PrimaryButton label="Sign in" busy={busy} onPress={() => void attempt()} />

      <View className="mt-4 items-center">
        <TextButton label="Forgot your password?" onPress={() => router.push('/forgot-password')} />
        <TextButton label="Create an account instead" onPress={() => router.replace('/sign-up')} />
      </View>
    </AuthScreen>
  );
}
