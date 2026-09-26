import { TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export function BackButton({ onBack, text = 'Volver', containerClassName = '' }) {
  const router = useRouter();

  const handlePress = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.75}
      className={`flex-row items-center bg-primary-700/90 border border-primary-400/50 px-3.5 py-1.5 rounded-full self-start shadow-md mb-3 ${containerClassName}`}
    >
      <Ionicons name="arrow-back" size={18} color="#2b9e82" style={{ marginRight: 6 }} />
      <Text className="text-primary-100 font-bold text-sm">{text}</Text>
    </TouchableOpacity>
  );
}
