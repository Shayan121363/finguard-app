import { Eye, EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface InputFieldProps extends TextInputProps {
  label: string;
  error?: string;
  isPassword?: boolean;
  testID?: string;
}

export function InputField({
  label,
  error,
  isPassword = false,
  testID,
  style,
  ...rest
}: InputFieldProps) {
  const { theme } = useTheme();
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.colors.inputBg,
            borderColor: error ? theme.colors.danger : theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <TextInput
          testID={testID}
          accessibilityLabel={testID || label}
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={hidden}
          style={[styles.input, { color: theme.colors.textPrimary }, style]}
          {...rest}
        />
        {isPassword && (
          <Pressable
            testID={`${testID || 'password'}-toggle`}
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            style={styles.eyeBtn}
          >
            {hidden ? (
              <Eye size={18} color={theme.colors.textSecondary} />
            ) : (
              <EyeOff size={18} color={theme.colors.textSecondary} />
            )}
          </Pressable>
        )}
      </View>
      {error ? (
        <Text testID={`${testID || 'input'}-error`} style={[styles.error, { color: theme.colors.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  eyeBtn: {
    paddingLeft: 10,
  },
  error: {
    fontSize: 12,
    marginTop: 5,
    fontWeight: '500',
  },
});
