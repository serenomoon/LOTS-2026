import { View, TouchableOpacity } from 'react-native';
import { TextApp } from './text';

export function SectionHeader({
  title,
  count,
  subtitle,
  actionLabel,
  actionIcon,
  onActionPress,
  containerClassName = 'flex-row items-center justify-between mb-3.5 mt-1',
  titleClassName = 'text-2xl font-bold text-bone-100',
  countBadgeClassName = 'bg-primary-500 px-2.5 py-0.5 rounded-full',
  countTextClassName = 'text-xs font-bold text-white',
  subtitleClassName = 'text-base font-medium text-bone-300 mt-0.5',
  actionButtonClassName = 'bg-primary-800 border border-primary-400 px-3 py-2 rounded-xl flex-row items-center shadow-md',
  actionTextClassName = 'text-base font-extrabold text-accent-400',
}) {
  const hasAction = Boolean(onActionPress || actionLabel || actionIcon);
  const hasCount = count !== undefined && count !== null;

  return (
    <View className={containerClassName}>
      <View className="flex-1 mr-2">
        <View className="flex-row items-center gap-x-2">
          <TextApp className={titleClassName}>{title}</TextApp>
          {hasCount && (
            <View className={countBadgeClassName}>
              <TextApp className={countTextClassName}>{count}</TextApp>
            </View>
          )}
        </View>
        {Boolean(subtitle) && (
          <TextApp className={subtitleClassName}>{subtitle}</TextApp>
        )}
      </View>

      {hasAction && (
        <TouchableOpacity
          onPress={onActionPress}
          activeOpacity={0.8}
          className={actionButtonClassName}
        >
          {actionIcon}
          {Boolean(actionLabel) && (
            <TextApp className={actionTextClassName}>{actionLabel}</TextApp>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}
