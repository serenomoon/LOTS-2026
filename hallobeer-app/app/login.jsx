import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';

const PERFILES_RAPIDOS = [
  { nombre: 'Dueño', email: 'dueno@hallobeer.com', password: '123456' },
  { nombre: 'Supervisor', email: 'supervisor@hallobeer.com', password: '123456' },
  { nombre: 'Metre', email: 'metre@hallobeer.com', password: '123456' },
  { nombre: 'Mozo', email: 'mozo@hallobeer.com', password: '123456' },
  { nombre: 'Cocinero', email: 'cocinero@hallobeer.com', password: '123456' },
  { nombre: 'Cantinero', email: 'cantinero@hallobeer.com', password: '123456' },
  { nombre: 'Cliente', email: 'cliente@hallobeer.com', password: '123456' },
];

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (!validarEmail(email.trim())) {
      Alert.alert('Error', 'El correo electrónico no es válido');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.replace('/(tabs)');
    }, 1500);
  };

  const handleIngresoRapido = (perfil) => {
    setEmail(perfil.email);
    setPassword(perfil.password);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Hallobeer</Text>
        <Text style={styles.subtitle}>Iniciar Sesión</Text>

        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Correo electrónico"
            placeholderTextColor="#A1887F"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            placeholderTextColor="#A1887F"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Ingresar</Text>}
          </TouchableOpacity>
        </View>

        <Text style={styles.rapidLabel}>— Ingreso rápido —</Text>

        <View style={styles.rapidContainer}>
          {PERFILES_RAPIDOS.map((perfil, index) => (
            <TouchableOpacity key={index} style={styles.rapidButton} onPress={() => handleIngresoRapido(perfil)}>
              <Text style={styles.rapidButtonText}>{perfil.nombre}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5EDE3' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 30, paddingVertical: 40 },
  title: { fontSize: 40, fontWeight: 'bold', color: '#5D4037', textAlign: 'center', marginBottom: 5 },
  subtitle: { fontSize: 18, color: '#795548', textAlign: 'center', marginBottom: 35 },
  formContainer: { marginBottom: 25 },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#D7CCC8',
    color: '#3E2723',
  },
  button: { backgroundColor: '#5D4037', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 5 },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  rapidLabel: { fontSize: 14, color: '#8D6E63', textAlign: 'center', marginBottom: 15 },
  rapidContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  rapidButton: { backgroundColor: '#D7CCC8', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, margin: 3 },
  rapidButtonText: { color: '#4E342E', fontSize: 12, fontWeight: '600' },
});