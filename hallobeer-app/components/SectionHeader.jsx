import { View, TouchableOpacity } from 'react-native';
import { TextApp } from './text';

export function SectionHeader({
  title,
  count,
  subtitle,
  actionLabel,
  actionIcon,
  onActionPress,
  containerClassName = 'mb-3.5 mt-1',
  titleClassName = 'text-2xl font-bold text-bone-100',
  countBadgeClassName = 'bg-primary-500 px-2 py-0.5 rounded-full',
  countTextClassName = 'text-xs font-extrabold text-accent-500',
  subtitleClassName = 'text-base font-medium text-bone-300 mt-1',
  actionButtonClassName = 'bg-primary-800 border border-primary-400 px-3 py-1.5 rounded-xl flex-row items-center shadow-md gap-x-1.5',
  actionTextClassName = 'text-xs font-extrabold text-accent-400',
}) {
  const hasAction = Boolean(onActionPress || actionLabel || actionIcon);
  const hasCount = count !== undefined && count !== null;

  return (
    <View className={containerClassName}>
      {/* FILA SUPERIOR: TÍTULO + BADGE (IZQ) Y BOTÓN DE ACCIÓN (DER) */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-x-2 flex-1 mr-2">
          <TextApp className={titleClassName}>{title}</TextApp>
          {hasCount && (
            <View className={countBadgeClassName}>
              <TextApp weight="black" style={{ fontSize: 13 }} className={countTextClassName}>{count}</TextApp>
            </View>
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

      {/* FILA INFERIOR: SUBTÍTULO A ANCHO COMPLETO */}
      {Boolean(subtitle) && (
        <TextApp className={subtitleClassName}>{subtitle}</TextApp>
      )}
    </View>
  );
}

