import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, FieldErrors, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { z } from 'zod';

import { Eye } from '@/public/svg/eye';
import { EyeOff } from '@/public/svg/eye-off';
import Button from './button';

const loginSchema = z.object({
  email: z.string().min(1, 'Enter email').pipe(z.email('Invalid email format')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = loginSchema
  .extend({
    confirmPassword: z.string().min(1, 'Confirm password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export type AuthFormType = 'login' | 'register';

type AuthFormProps = {
  type: AuthFormType;
  onSubmitLogin?: (data: LoginFormData) => void;
  onSubmitRegister?: (data: RegisterFormData) => void;
  onSuccess?: () => void;
};

export default function AuthForm({
  type,
  onSubmitLogin,
  onSubmitRegister,
  onSuccess,
}: AuthFormProps) {
  const isLogin = type === 'login';
  const schema = isLogin ? loginSchema : registerSchema;
  const [showPassword, setShowPassword] = useState({ password: false, confirmPassword: false });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginFormData | RegisterFormData>({
    resolver: zodResolver(schema),
    defaultValues: isLogin
      ? { email: '', password: '' }
      : { email: '', password: '', confirmPassword: '' },
    mode: 'onBlur',
  });

  useEffect(() => {
    reset(isLogin ? { email: '', password: '' } : { email: '', password: '', confirmPassword: '' });
  }, [type, isLogin, reset]);

  const onSubmit = (data: LoginFormData | RegisterFormData) => {
    if (isLogin) {
      onSubmitLogin?.(data as LoginFormData);
    } else {
      onSubmitRegister?.(data as RegisterFormData);
    }
    onSuccess?.();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardView}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{isLogin ? 'Login' : 'Register'}</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="email@example.com"
                placeholderTextColor="rgba(255,255,255,0.5)"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.password && styles.inputError]}
                placeholder="••••••••"
                placeholderTextColor="rgba(255,255,255,0.5)"
                secureTextEntry={!showPassword.password}
                autoComplete={isLogin ? 'password' : 'new-password'}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          <TouchableOpacity
            style={styles.eyeIcon}
            onPress={() => setShowPassword({ ...showPassword, password: !showPassword.password })}
          >
            {showPassword.password ? (
              <Eye height="24px" width="24px" />
            ) : (
              <EyeOff height="24px" width="24px" />
            )}
          </TouchableOpacity>
          {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}
        </View>

        {!isLogin && (
          <View style={styles.field}>
            <Text style={styles.label}>Confirm password</Text>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => {
                const confirmError = (errors as FieldErrors<RegisterFormData>).confirmPassword;
                return (
                  <TextInput
                    style={[styles.input, confirmError && styles.inputError]}
                    placeholder="••••••••"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    secureTextEntry={!showPassword.confirmPassword}
                    autoComplete="new-password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                );
              }}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() =>
                setShowPassword({ ...showPassword, confirmPassword: !showPassword.confirmPassword })
              }
            >
              {showPassword.confirmPassword ? (
                <Eye height="24px" width="24px" />
              ) : (
                <EyeOff height="24px" width="24px" />
              )}
            </TouchableOpacity>
            {(errors as FieldErrors<RegisterFormData>).confirmPassword && (
              <Text style={styles.errorText}>
                {(errors as FieldErrors<RegisterFormData>).confirmPassword?.message}
              </Text>
            )}
          </View>
        )}

        <View style={styles.submitBtn}>
          <Button onPress={handleSubmit(onSubmit)}>{isLogin ? 'Login' : 'Register'}</Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 24,
    textAlign: 'center',
  },
  field: {
    marginBottom: 16,
    position: 'relative',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: 'white',
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    bottom: 14,
  },
  inputError: {
    borderColor: '#ff6b6b',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    marginTop: 4,
    position: 'absolute',
    bottom: -15,
    left: 0,
    right: 0,
  },
  submitBtn: {
    marginTop: 24,
  },
});
