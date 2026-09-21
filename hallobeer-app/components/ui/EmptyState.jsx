import { View, Text, TouchableOpacity } from 'react-native';
import { TextApp } from './text';

export function EmptyState({
  icon = '🍽️',
  title = '¡Sin elementos!',
  subtitle,
  actionLabel,
  onAction,
  containerClassName = 'bg-primary-800/60 px-6 py-16 rounded-2xl border border-primary-500/30 items-center justify-center my-auto shadow-sm w-full',
  titleClassName = 'text-[16px] font-bold text-bone-100 text-center mb-1',
  subtitleClassName = 'text-base text-accent-500 text-center',
}) {
  return (
    <View className={containerClassName}>
      {typeof icon === 'string' ? (
        <Text className="text-4xl mb-3">{icon}</Text>
      ) : (
        <View className="mb-3">{icon}</View>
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
          className="mt-4 bg-primary-700 border border-primary-400/50 px-4 py-2 rounded-xl"
        >
          <TextApp className="text-accent-400 text-xs font-bold">{actionLabel}</TextApp>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
