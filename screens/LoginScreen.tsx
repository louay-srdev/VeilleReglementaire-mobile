import React, { useMemo, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  type TextInputProps,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Switch,
  Alert,
  ActivityIndicator,
  Animated,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useDispatch, useSelector } from "react-redux";
import { RootStackParamList } from "../navigation/AppNavigator";
import { setCredentials, selectIsAuthenticated } from "../src/store/authSlice";
import { useLoginMutation } from "../src/api/apiSlice";
import { Mail, Lock, Eye, EyeOff, Shield } from "lucide-react-native";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

// ─── Error Message Mapping ─────────────────────────────────────────────────────
function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as any).data;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message[0] : data.message;
    }
  }

  if (error && typeof error === "object" && "status" in error) {
    const status = (error as any).status;
    if (status === 401) return "Email ou mot de passe incorrect.";
    if (status === 404) return "Service indisponible. Vérifiez votre connexion.";
    if (status === 500) return "Erreur serveur. Réessayez plus tard.";
  }

  if (error && typeof error === "object" && "message" in error) {
    return (error as any).message || "Une erreur est survenue. Réessayez.";
  }

  return "Une erreur est survenue. Réessayez.";
}

// ─── FormInput (Internal Focus Management) ────────────────────────────────────
const FormInput = React.memo(({ icon, rightElement, style, ...rest }: any) => {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[styles.inputContainer, focused && styles.inputContainerFocused]}
    >
      <View pointerEvents="none">{icon}</View>
      <TextInput
        {...rest}
        style={[styles.input, style]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        underlineColorAndroid="transparent"
        // CRITICAL FOR ANDROID:
        blurOnSubmit={false}
        disableFullscreenUI={true}
      />
      {rightElement}
    </View>
  );
});

function LoginScreen({ navigation }: Props) {
  const dispatch = useDispatch();
  const [login, { isLoading, isSuccess, isError, data, error }] =
    useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Prevent Redux from triggering re-renders during typing
  const isAuthenticated = useSelector(selectIsAuthenticated, () => true);

  useEffect(() => {
    if (isAuthenticated) {
      navigation.reset({ index: 0, routes: [{ name: "Main" }] });
    }
  }, [isAuthenticated]);

  // When login succeeds, persist credentials into Redux
  useEffect(() => {
    if (isSuccess && data) {
      dispatch(setCredentials({ token: data.access_token, user: data.user }));
    }
  }, [isSuccess, data, dispatch]);

  // Surface API error into localError (for potential UI display)
  useEffect(() => {
    if (isError && error) {
      setLocalError(getErrorMessage(error));
    }
  }, [isError, error]);

  const handleLogin = async () => {
    if (!email.trim() || !password) return;
    try {
      await login({ email: email.trim(), password }).unwrap();
    } catch (err) {}
  };

  const passwordToggle = useMemo(
    () => (
      <TouchableOpacity
        onPress={() => setShowPassword(!showPassword)}
        style={styles.eyeIcon}
      >
        {showPassword ? (
          <EyeOff size={20} color="#6b7280" />
        ) : (
          <Eye size={20} color="#6b7280" />
        )}
      </TouchableOpacity>
    ),
    [showPassword],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="always"
          // CRITICAL: Prevents Android from "clipping" the input during keyboard slide
          removeClippedSubviews={false}
        >
          <View style={styles.contentContainer}>
            <View style={styles.headerContainer}>
              <View style={styles.logoBg}>
                <Shield size={32} color="#ffffff" />
              </View>
              <Text style={styles.title}>Bienvenue</Text>
              <Text style={styles.subtitle}>
                Connectez-vous à votre plateforme
              </Text>
            </View>

            <FormInput
              icon={<Mail size={20} color="#6b7280" style={styles.inputIcon} />}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Adresse e-mail"
              editable={!isLoading}
            />

            <FormInput
              icon={<Lock size={20} color="#6b7280" style={styles.inputIcon} />}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="Mot de passe"
              editable={!isLoading}
              rightElement={passwordToggle}
            />

            <TouchableOpacity
              style={[
                styles.loginButton,
                (!email.trim() || !password || isLoading) &&
                  styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.loginButtonText}>Se connecter</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("Signup")}
              style={{ marginTop: 20 }}
            >
              <Text style={{ textAlign: "center", color: "#3b82f6" }}>
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#ffffff" },
  scrollContent: {
    flexGrow: 1,
    // REMOVED justifyContent: 'center' - THIS IS THE FIX
    paddingTop: 60,
  },
  contentContainer: { paddingHorizontal: 24 },
  headerContainer: { alignItems: "center", marginBottom: 40 },
  logoBg: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontSize: 28, fontWeight: "700", color: "#111827" },
  subtitle: { fontSize: 16, color: "#6b7280", textAlign: "center" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  inputContainerFocused: { borderColor: "#3b82f6", backgroundColor: "#ffffff" },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: "#111827", paddingVertical: 16 },
  eyeIcon: { padding: 4 },
  loginButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  loginButtonDisabled: { backgroundColor: "#d1d5db" },
  loginButtonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});

export default React.memo(LoginScreen);
