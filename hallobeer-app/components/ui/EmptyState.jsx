import { View, Text, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from './text';

export function EmptyState({
  icon = '🍽️',
  title = '¡Sin elementos!',
  subtitle,
  message,
  actionLabel,
  onAction,
  containerClassName = 'bg-primary-800/60 px-6 py-10 rounded-2xl border border-primary-500/30 items-center justify-center mt-2 shadow-sm w-full',
  titleClassName = 'text-2xl font-black text-bone-100 text-center mb-1.5',
  subtitleClassName = 'text-base text-bone-200 text-center font-bold mt-1',
}) {
  const displaySubtitle = subtitle || message;

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon !== 'string') {
      return <View className="mb-3.5">{icon}</View>;
    }
    const isEmoji = /^\p{Extended_Pictographic}+$/u.test(icon.trim());
    if (isEmoji) {
      return <Text className="text-5xl mb-3.5">{icon}</Text>;
    }
    return (
      <View className="mb-3.5">
        <FontAwesome6 name={icon} size={44} color="#8FD943" />
      </View>
    );
  };

  return (
    <View className={containerClassName}>
      {renderIcon()}

      {title ? (
        <TextApp className={titleClassName}>
          {title}
        </TextApp>
      ) : null}

      {displaySubtitle ? (
        <TextApp className={subtitleClassName}>
          {displaySubtitle}
        </TextApp>
      ) : null}

      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          activeOpacity={0.7}
          className="mt-4 bg-primary-700 border border-primary-400/50 px-5 py-2.5 rounded-xl"
        >
          <TextApp className="text-accent-400 text-sm font-bold">{actionLabel}</TextApp>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
