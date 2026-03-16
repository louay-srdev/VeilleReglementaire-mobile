import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useDispatch, useSelector } from "react-redux";
import { RootStackParamList } from "../navigation/AppNavigator";
import { setCredentials, selectIsAuthenticated } from "../src/store/authSlice";
import { useRegisterMutation } from "../src/api/apiSlice";
import { Mail, Lock, User, Eye, EyeOff, Shield } from "lucide-react-native";

type Props = NativeStackScreenProps<RootStackParamList, "Signup">;

// ─────────────────────────────────────────────
// SAME FORM INPUT AS LOGIN
// ─────────────────────────────────────────────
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
        blurOnSubmit={false}
        disableFullscreenUI={true}
      />
      {rightElement}
    </View>
  );
});

// ─────────────────────────────────────────────
// SIGNUP SCREEN — SAME STRUCTURE AS LOGIN
// ─────────────────────────────────────────────
function SignupScreen({ navigation }: Props) {
  const dispatch = useDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Prevent Redux from re-rendering the page (critical)
  const isAuthenticated = useSelector(selectIsAuthenticated, () => true);

  if (isAuthenticated) {
    navigation.reset({ index: 0, routes: [{ name: "Main" }] });
  }

  const togglePassword = useCallback(() => setShowPassword((v) => !v), []);

  const passwordToggle = useMemo(
    () => (
      <TouchableOpacity onPress={togglePassword} style={styles.eyeIcon}>
        {showPassword ? (
          <EyeOff size={20} color="#6b7280" />
        ) : (
          <Eye size={20} color="#6b7280" />
        )}
      </TouchableOpacity>
    ),
    [showPassword, togglePassword],
  );

  const handleSignup = useCallback(async () => {
    setLocalError(null);

    if (!email.trim() || !password) {
      setLocalError("Veuillez renseigner l'email et le mot de passe.");
      return;
    }

    if (password.length < 6) {
      setLocalError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    try {
      const result = await register({
        email: email.trim(),
        password,
        fullName: fullName.trim() || undefined,
      }).unwrap();

      dispatch(
        setCredentials({ token: result.access_token, user: result.user }),
      );
    } catch (e) {
      setLocalError("Erreur lors de l'inscription.");
    }
  }, [email, password, fullName, register, dispatch]);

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
          removeClippedSubviews={false}
        >
          <View style={styles.contentContainer}>
            {/* HEADER */}
            <View style={styles.headerContainer}>
              <View style={styles.logoBg}>
                <Shield size={32} color="#ffffff" />
              </View>
              <Text style={styles.title}>Créer un compte</Text>
              <Text style={styles.subtitle}>Rejoignez votre plateforme</Text>
            </View>

            {/* FULL NAME */}
            <FormInput
              icon={<User size={20} color="#6b7280" style={styles.inputIcon} />}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Nom complet"
              editable={!isLoading}
              selectionColor="#3b82f6"
            />

            {/* EMAIL */}
            <FormInput
              icon={<Mail size={20} color="#6b7280" style={styles.inputIcon} />}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Adresse e‑mail"
              editable={!isLoading}
              selectionColor="#3b82f6"
            />

            {/* PASSWORD */}
            <FormInput
              icon={<Lock size={20} color="#6b7280" style={styles.inputIcon} />}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="Mot de passe"
              editable={!isLoading}
              selectionColor="#3b82f6"
              rightElement={passwordToggle}
            />

            {localError && <Text style={styles.errorText}>{localError}</Text>}

            {/* SUBMIT */}
            <TouchableOpacity
              style={[
                styles.signupButton,
                (!email.trim() || !password || isLoading) &&
                  styles.signupButtonDisabled,
              ]}
              onPress={handleSignup}
              disabled={!email.trim() || !password || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.signupButtonText}>S'inscrire</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginTop: 20 }}
            >
              <Text style={{ textAlign: "center", color: "#3b82f6" }}>
                Déjà un compte ? Se connecter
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
    paddingTop: 60, // SAME AS LOGIN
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
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 4,
  },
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
  inputContainerFocused: {
    borderColor: "#3b82f6",
    backgroundColor: "#ffffff",
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: "#111827", paddingVertical: 16 },
  eyeIcon: { padding: 4 },
  signupButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  signupButtonDisabled: { backgroundColor: "#d1d5db" },
  signupButtonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
  errorText: { color: "#dc2626", marginBottom: 16, textAlign: "center" },
});

export default React.memo(SignupScreen);
