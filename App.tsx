import React, { useEffect, useState } from 'react';
import { Button, Text, TextInput, View, StyleSheet } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { ResponseType, makeRedirectUri } from 'expo-auth-session';

import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithCredential,
  GoogleAuthProvider,
  type User,
} from 'firebase/auth';
import { auth } from './src/firebase';

WebBrowser.maybeCompleteAuthSession();

export default function App() {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('12345678');
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  const redirectUri = 'https://auth.expo.io/@danilo951/expo-firebase-auth';

  const [request, response, promptAsync] = Google.useAuthRequest({
    responseType: ResponseType.IdToken,
    expoClientId:
      '628911158303-3lir4us4m90c9shgurbcd9envbj2ptjf.apps.googleusercontent.com',
    androidClientId:
      '628911158303-3lir4us4m90c9shgurbcd9envbj2ptjf.apps.googleusercontent.com',
    iosClientId:
      '628911158303-3lir4us4m90c9shgurbcd9envbj2ptjf.apps.googleusercontent.com',
    redirectUri,
    selectAccount: true,
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.authentication?.idToken ?? null;
      const accessToken = response.authentication?.accessToken ?? undefined;

      if (!idToken) {
        setError('No se obtuvo idToken de Google.');
        return;
      }

      const credential = GoogleAuthProvider.credential(idToken, accessToken);
      signInWithCredential(auth, credential).catch((e: any) =>
        setError(e?.message ?? String(e))
      );
    }
  }, [response]);

  const doSignUpEmail = async () => {
    setError(null);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    }
  };

  const doSignInEmail = async () => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    }
  };

  const doSignInGoogle = async () => {
    setError(null);
    await promptAsync({ useProxy: true });
  };

  const doLogout = async () => {
    setError(null);
    try {
      await signOut(auth);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Auth + Expo</Text>

      {user ? (
        <>
          <Text style={styles.text}>
            ¡Hola, {user.email ?? 'usuario Google'}!
          </Text>
          <Button title='Cerrar sesión' onPress={doLogout} />
        </>
      ) : (
        <>
          <TextInput
            placeholder='Correo'
            autoCapitalize='none'
            keyboardType='email-address'
            value={email}
            onChangeText={setEmail}
            style={styles.input}
          />
          <TextInput
            placeholder='Contraseña'
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />

          <View style={styles.row}>
            <Button title='Crear cuenta' onPress={doSignUpEmail} />
            <View style={{ width: 12 }} />
            <Button title='Entrar (Email)' onPress={doSignInEmail} />
          </View>

          <View style={{ height: 16 }} />
          <Button
            title='Entrar con Google'
            onPress={doSignInGoogle}
            disabled={!request}
          />
        </>
      )}

      {error && <Text style={styles.error}>Error: {error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 12, padding: 24, justifyContent: 'center' },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'center' },
  text: { textAlign: 'center', marginBottom: 12 },
  error: { color: 'red', marginTop: 12, textAlign: 'center' },
});
