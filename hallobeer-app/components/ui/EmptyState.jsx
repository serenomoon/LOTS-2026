import { View, Text, TouchableOpacity } from 'react-native';
import { TextApp } from './text';

export function EmptyState({
  icon = '🍽️',
  title = '¡Sin elementos!',
  subtitle,
  actionLabel,
  onAction,
  containerClassName = 'bg-primary-800/60 px-6 py-12 rounded-2xl border border-primary-500/30 items-center justify-center my-auto shadow-sm w-full',
  titleClassName = 'text-xl font-black text-bone-100 text-center mb-1.5',
  subtitleClassName = 'text-lg text-accent-400 text-center font-medium',
}) {
  return (
    <View className={containerClassName}>
      {typeof icon === 'string' ? (
        <Text className="text-5xl mb-3.5">{icon}</Text>
      ) : (
        <View className="mb-3.5">{icon}</View>
      )}

      {title ? (
        <TextApp className={titleClassName}>
          {title}
        </TextApp>
      ) : null}

      {subtitle ? (
        <TextApp className={subtitleClassName}>
          {subtitle}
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
