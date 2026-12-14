import { forwardRef } from 'react';
import { TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import colors from '@/theme/colors';

import { Caption, Secondary } from './text';

/**
 * A labelled text box with room for one sentence of error underneath.
 *
 * The label is always visible rather than a placeholder that vanishes as you type: a placeholder
 * is the single most common accessibility mistake in a sign-up form, and the one thing you want
 * while fixing a typo is to still be told which box you are in.
 *
 * `autoComplete` and `textContentType` are set by the caller through `kind` rather than passed
 * one by one, so the phone's own password manager offers to fill and save the right thing — the
 * difference between `new-password` and `current-password` is what makes iOS suggest a strong
 * password on sign-up and the saved one on sign-in.
 */

type Kind = 'name' | 'email' | 'current-password' | 'new-password' | 'search';

const KINDS: Record<Kind, Partial<TextInputProps>> = {
  name: {
    autoCapitalize: 'words',
    autoComplete: 'name',
    textContentType: 'name',
  },
  email: {
    keyboardType: 'email-address',
    autoCapitalize: 'none',
    autoCorrect: false,
    spellCheck: false,
    autoComplete: 'email',
    textContentType: 'emailAddress',
  },
  'current-password': {
    secureTextEntry: true,
    autoCapitalize: 'none',
    autoCorrect: false,
    autoComplete: 'current-password',
    textContentType: 'password',
  },
  search: {
    autoCapitalize: 'none',
    autoCorrect: false,
    enterKeyHint: 'search',
    clearButtonMode: 'while-editing',
  },
  'new-password': {
    secureTextEntry: true,
    autoCapitalize: 'none',
    autoCorrect: false,
    autoComplete: 'new-password',
    textContentType: 'newPassword',
  },
};

type Props = {
  label: string;
  kind: Kind;
  value: string;
  onChangeText: (value: string) => void;
  /** One sentence, or null. Shown under the box and announced with the field. */
  problem?: string | null;
  /** A hint under the box when there is no problem — "At least 6 characters". */
  hint?: string;
  returnKeyType?: TextInputProps['returnKeyType'];
  /** 'submit' keeps the keyboard up while focus moves to the next box; the last box should blur. */
  submitBehavior?: TextInputProps['submitBehavior'];
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
  editable?: boolean;
  /** Opens the keyboard as the screen appears — only where typing is the whole point. */
  autoFocus?: boolean;
};

export const TextField = forwardRef<TextInputInstance, Props>(function TextField(
  {
    label,
    kind,
    value,
    onChangeText,
    problem = null,
    hint,
    returnKeyType,
    submitBehavior,
    onSubmitEditing,
    editable = true,
    autoFocus = false,
  },
  ref,
) {
  return (
    <View className="mb-4">
      <Secondary className="mb-2">{label}</Secondary>
      <TextInput
        ref={ref}
        className={`min-h-[52px] rounded-2xl bg-bg-overlay px-4 font-body text-body leading-body text-text-primary ${
          problem === null ? '' : 'border border-danger'
        }`}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.text.muted}
        selectionColor={colors.accent.DEFAULT}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        editable={editable}
        autoFocus={autoFocus}
        submitBehavior={submitBehavior}
        accessibilityLabel={label}
        // Read out with the field, so the reason a form will not submit is never visual only.
        accessibilityHint={problem ?? hint}
        {...KINDS[kind]}
      />
      {problem === null ? (
        hint === undefined ? null : (
          <Caption className="mt-1.5">{hint}</Caption>
        )
      ) : (
        <Caption className="mt-1.5 text-danger">{problem}</Caption>
      )}
    </View>
  );
});
