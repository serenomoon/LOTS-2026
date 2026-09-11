import { View, TouchableOpacity, useWindowDimensions } from 'react-native';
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
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 380;
  const hasAction = Boolean(onActionPress || actionLabel || actionIcon);
  const hasCount = count !== undefined && count !== null;

  return (
    <View className={containerClassName}>
      <View className="flex-row items-center justify-between">
        {/* COLUMNA IZQUIERDA: TÍTULO + BADGE Y SUBTÍTULO DIRECTAMENTE DEBAJO */}
        <View className="flex-1 mr-2 justify-center">
          <View className="flex-row items-center gap-x-2">
            <TextApp className={titleClassName} numberOfLines={1} adjustsFontSizeToFit style={{ minimumFontScale: 0.85 }}>
              {title}
            </TextApp>
            {hasCount && (
              <View className={countBadgeClassName}>
                <TextApp weight="black" style={{ fontSize: 13 }} className={countTextClassName}>{count}</TextApp>
              </View>
            )}
          </View>

          {Boolean(subtitle) && (
            <TextApp className={subtitleClassName}>{subtitle}</TextApp>
          )}
        </View>

        {/* COLUMNA DERECHA: BOTÓN DE ACCIÓN CENTRADO ALTO DE LA SECCIÓN */}
        {hasAction && (
          <TouchableOpacity
            onPress={onActionPress}
            activeOpacity={0.8}
            className={
              isSmallScreen
                ? 'bg-primary-800 border border-primary-400 px-2.5 py-1.5 rounded-xl flex-col items-center justify-center shadow-md shrink-0 min-w-[75px]'
                : actionButtonClassName
            }
          >
            {isSmallScreen ? (
              <>
                {Boolean(actionLabel) && (
                  <TextApp className="text-[11px] leading-tight font-extrabold text-accent-400 text-center mb-0.5" numberOfLines={2}>
                    {actionLabel.includes(' ') ? actionLabel.replace(' ', '\n') : actionLabel}
                  </TextApp>
                )}
                {actionIcon}
              </>
            ) : (
              <>
                {actionIcon}
                {Boolean(actionLabel) && (
                  <TextApp className={actionTextClassName}>{actionLabel}</TextApp>
                )}
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

