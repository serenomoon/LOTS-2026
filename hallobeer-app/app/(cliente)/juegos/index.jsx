// app/(cliente)/cliente_home/juegos/index.jsx
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderBar } from '@/components';
import TresEnRaya from '@/components/juegos/TresEnRaya';
import MemoryGame from '@/components/juegos/Memory';
import CazadorFantasmas from '@/components/juegos/CazadorFantasmas';

// ✅ Colores HalloBeer
const COLORS = {
  primary: {
    500: '#9A46CB',
    600: '#6B2390',
    700: '#551B73',
    800: '#3E1454',
    900: '#280C36',
  },
  bone: {
    100: '#FBF4E6',
    200: '#F5E7CE',
    300: '#EAD6AE',
  },
  accent: {
    400: '#A9E85E',
    500: '#8FD943',
  },
  secondary: {
    500: '#1FA372',
  },
  halloween: '#FF6B35',
  violet: '#805ad5',
  surface: '#2d3748',
};

export default function JuegosScreen() {
  const router = useRouter();
  const [juegoSeleccionado, setJuegoSeleccionado] = useState(null);
  const [resultado, setResultado] = useState(null);

  const handleResultado = (data) => {
    console.log('🎮 Resultado del juego:', data);
    setResultado(data);
    
    if (data.descuento > 0) {
      console.log(`🎉 ${data.descuento}% de descuento aplicado`);
    }
  };

  const handleVolver = () => {
    setJuegoSeleccionado(null);
    setResultado(null);
  };

  const handleVolverAlMenu = () => {
    setJuegoSeleccionado(null);
    setResultado(null);
  };

  // ✅ Renderizar juego seleccionado
  if (juegoSeleccionado === 'cazador') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.primary[600] }}>
        <TouchableOpacity 
          onPress={handleVolver}
          style={{ padding: 20, paddingTop: 40 }}
        >
          <Text style={{ color: COLORS.bone[100], fontSize: 18, fontWeight: '700' }}>
            ← Volver
          </Text>
        </TouchableOpacity>
        
        <CazadorFantasmas 
          onResultado={handleResultado} 
          onVolverAlMenu={handleVolverAlMenu}
        />
      </View>
    );
  }

  if (juegoSeleccionado === 'tresenraya') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.primary[600] }}>
        <TouchableOpacity 
          onPress={handleVolver}
          style={{ padding: 20, paddingTop: 40 }}
        >
          <Text style={{ color: COLORS.bone[100], fontSize: 18, fontWeight: '700' }}>
            ← Volver
          </Text>
        </TouchableOpacity>
        
        <TresEnRaya 
          onResultado={handleResultado} 
          onVolverAlMenu={handleVolverAlMenu}
        />
      </View>
    );
  }

  if (juegoSeleccionado === 'memory') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.primary[600] }}>
        <TouchableOpacity 
          onPress={handleVolver}
          style={{ padding: 20, paddingTop: 40 }}
        >
          <Text style={{ color: COLORS.bone[100], fontSize: 18, fontWeight: '700' }}>
            ← Volver
          </Text>
        </TouchableOpacity>
        
        <MemoryGame 
          onResultado={handleResultado} 
          onVolverAlMenu={handleVolverAlMenu}
        />
      </View>
    );
  }

  // ✅ Menú principal de juegos
  return (
    <SafeAreaView className="flex-1 bg-background px-4 pt-2" edges={['top', 'left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="JUEGOS Y DESCUENTOS" />

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
        style={{ flex: 1 }}
      >
        {/* Título */}
        <View style={{ marginBottom: 16, marginTop: 4 }} className="bg-primary-700 border border-primary-500/40 rounded-2xl p-5 mb-5 shadow-lg">
          <Text style={{ 
            fontSize: 21, 
            fontWeight: '900', 
            color: COLORS.bone[100],
            fontFamily: 'Nunito',
            textShadowColor: 'rgba(0,0,0,0.3)',
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
          }}
          className="text-center">
           ¡Juga y desconta!
          </Text>
          <Text style={{ 
            color: COLORS.bone[300], 
            fontSize: 14,
            fontFamily: 'Nunito',
            fontWeight: '600',
            marginTop: 2,
          }}
          className="text-center">
            ¡Juega y gana descuentos para tu pedido! 🎃
          </Text>
        </View>
        
        {/* ✅ Tarjetas ocupando todo el espacio disponible */}
        <View style={{ flex: 1, gap: 14 }}>
          {/* Tarjeta: Cazador de Fantasmas */}
          <TouchableOpacity 
            onPress={() => setJuegoSeleccionado('cazador')}
            style={{
              backgroundColor: COLORS.surface,
              padding: 20,
              borderRadius: 16,
              flex: 1,
              minHeight: 100,
              borderLeftWidth: 5,
              borderLeftColor: COLORS.halloween,
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              justifyContent: 'center',
            }}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 56, 
                height: 56, 
                borderRadius: 28, 
                backgroundColor: COLORS.primary[700],
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
                borderWidth: 2,
                borderColor: COLORS.primary[400],
              }}>
                <Text style={{ fontSize: 30 }}>👻</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 20, 
                  color: COLORS.bone[100],
                  fontWeight: '800',
                  fontFamily: 'Nunito',
                }}>
                  Cazador de Fantasmas
                </Text>
                <Text style={{ 
                  color: COLORS.bone[300], 
                  fontSize: 14,
                  fontFamily: 'Nunito',
                  fontWeight: '600',
                }}>
                  Atrapa fantasmas y gana hasta 25% 👻
                </Text>
              </View>
              <View style={{
                backgroundColor: COLORS.halloween,
                paddingHorizontal: 12,
                paddingVertical: 4,
                borderRadius: 20,
              }}>
                <Text style={{
                  color: COLORS.bone[100],
                  fontSize: 10,
                  fontWeight: '800',
                  fontFamily: 'Nunito',
                }}>
                  NUEVO
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Tarjeta: Tres en Raya */}
          <TouchableOpacity 
            onPress={() => setJuegoSeleccionado('tresenraya')}
            style={{
              backgroundColor: COLORS.surface,
              padding: 20,
              borderRadius: 16,
              flex: 1,
              minHeight: 100,
              borderLeftWidth: 5,
              borderLeftColor: COLORS.secondary[500],
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              justifyContent: 'center',
            }}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 56, 
                height: 56, 
                borderRadius: 28, 
                backgroundColor: COLORS.primary[700],
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
                borderWidth: 2,
                borderColor: COLORS.primary[400],
              }}>
                <Text style={{ fontSize: 30 }}>❌</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 20, 
                  color: COLORS.bone[100],
                  fontWeight: '800',
                  fontFamily: 'Nunito',
                }}>
                  Tres en Raya
                </Text>
                <Text style={{ 
                  color: COLORS.bone[300], 
                  fontSize: 14,
                  fontFamily: 'Nunito',
                  fontWeight: '600',
                }}>
                  Gana y obtén hasta 15% de descuento 🎯
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Tarjeta: Juego de Memoria */}
          <TouchableOpacity 
            onPress={() => setJuegoSeleccionado('memory')}
            style={{
              backgroundColor: COLORS.surface,
              padding: 20,
              borderRadius: 16,
              flex: 1,
              minHeight: 100,
              borderLeftWidth: 5,
              borderLeftColor: COLORS.violet,
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              justifyContent: 'center',
            }}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 56, 
                height: 56, 
                borderRadius: 28, 
                backgroundColor: COLORS.primary[700],
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
                borderWidth: 2,
                borderColor: COLORS.primary[400],
              }}>
                <Text style={{ fontSize: 30 }}>🧠</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 20, 
                  color: COLORS.bone[100],
                  fontWeight: '800',
                  fontFamily: 'Nunito',
                }}>
                  Juego de Memoria
                </Text>
                <Text style={{ 
                  color: COLORS.bone[300], 
                  fontSize: 14,
                  fontFamily: 'Nunito',
                  fontWeight: '600',
                }}>
                  Encuentra todos los pares y gana hasta 25% 🧩
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer decorativo */}
        <View style={{ 
          marginTop: 20, 
          paddingVertical: 16, 
          borderTopWidth: 1, 
          borderTopColor: COLORS.primary[700],
          alignItems: 'center',
        }}>
          <Text style={{ 
            color: COLORS.primary[300], 
            fontSize: 12,
            fontFamily: 'Nunito',
            fontWeight: '600',
          }}>
            🎃 HalloBeer · Juegos temáticos
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}