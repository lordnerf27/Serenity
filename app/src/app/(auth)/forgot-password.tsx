import { useState } from 'react';

import { useAuth } from '@/auth/auth-context';
import { emailProblem } from '@/auth/auth-validate';
import { AuthScreen } from '@/components/auth-screen';
import { PrimaryButton } from '@/components/button';
import { Notice } from '@/components/notice';
import { TextField } from '@/components/text-field';

/**
 * Ask for a password-reset email.
 *
 * The success message says "if there is an account" on purpose, and the screen shows it whether
 * or not the address is registered: telling a stranger which email addresses have accounts here
 * is a privacy leak, and Supabase deliberately does not distinguish the two either.
 *
 * The link in that email opens the app at `reset-password` — see `src/auth/auth-deep-link.ts`.
 */
export default function ForgotPasswordScreen() {
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const emailFault = emailProblem(email);

  async function attempt() {
    setSubmitted(true);
    setProblem(null);
    if (emailFault !== null) return;

    setBusy(true);
    const failure = await sendPasswordReset(email);
    setBusy(false);
    if (failure === null) {
      setSent(true);
    } else {
      setProblem(failure.message);
    }
  }

  if (sent) {
    return (
      <AuthScreen
        title="Check your email"
        intro={`If there is an account for ${email.trim()}, a link to set a new password is on its way. Open it on this phone.`}
      >
        <Notice
          tone="info"
          message="The link works once and expires after an hour. Ask again if it runs out."
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Reset your password"
      intro="Tell us your email address and we will send you a link to set a new password."
    >
      {problem === null ? null : <Notice tone="error" message={problem} />}

      <TextField
        label="Email"
        kind="email"
        value={email}
        onChangeText={setEmail}
        problem={submitted ? emailFault : null}
        returnKeyType="go"
        onSubmitEditing={() => void attempt()}
        editable={!busy}
      />

      <PrimaryButton label="Send the link" busy={busy} onPress={() => void attempt()} />
    </AuthScreen>
  );
}
