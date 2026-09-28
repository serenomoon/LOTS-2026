import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, Animated, Dimensions, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { TextApp } from '../ui/text';
import * as Haptics from 'expo-haptics';

export function CustomTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const windowWidth = Dimensions.get('window').width;
  const [containerWidth, setContainerWidth] = useState(windowWidth);

  // Filtrar rutas ocultas (ej. href: null o display: none)
  const visibleRoutes = state.routes.filter((route) => {
    const { options } = descriptors[route.key] || {};
    if (!options) return true;
    if (options.href === null) return false;
    if (options.display === 'none') return false;
    if (options.tabBarItemStyle?.display === 'none') return false;
    return true;
  });

  const activeRoute = state.routes[state.index];
  const activeIndex = visibleRoutes.findIndex((r) => r.key === activeRoute?.key);
  const totalTabs = visibleRoutes.length || 1;
  const tabWidth = containerWidth / totalTabs;

  const initialCenterX = (Math.max(0, activeIndex) + 0.5) * tabWidth;
  const animatedCenterX = useRef(new Animated.Value(initialCenterX)).current;
  const [currentCenterX, setCurrentCenterX] = useState(initialCenterX);

  useEffect(() => {
    const listenerId = animatedCenterX.addListener(({ value }) => {
      setCurrentCenterX(value);
    });
    return () => {
      animatedCenterX.removeListener(listenerId);
    };
  }, []);

  useEffect(() => {
    if (activeIndex < 0) return;
    const targetCenterX = (activeIndex + 0.5) * tabWidth;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}

    Animated.spring(animatedCenterX, {
      toValue: targetCenterX,
      friction: 6,
      tension: 110,
      useNativeDriver: false,
    }).start();
  }, [activeIndex, tabWidth]);

  // Dimensiones de la curva estilo domo / ola neón
  const topPadding = 3;
  const curveHeight = 16;
  const curveWidth = 72;
  const barHeight = 60 + Math.max(insets.bottom, 6);
  const totalSvgHeight = barHeight + curveHeight + topPadding;

  const peakY = topPadding;
  const flatY = topPadding + curveHeight;

  const left = currentCenterX - curveWidth / 2;
  const right = currentCenterX + curveWidth / 2;

  // Path SVG del fondo con ola curva sobre la pestaña activa
  const bgPath = `
    M 0,${flatY}
    L ${Math.max(0, left)},${flatY}
    C ${left + curveWidth * 0.25},${flatY} ${left + curveWidth * 0.22},${peakY} ${currentCenterX},${peakY}
    C ${right - curveWidth * 0.22},${peakY} ${right - curveWidth * 0.25},${flatY} ${Math.min(containerWidth, right)},${flatY}
    L ${containerWidth},${flatY}
    L ${containerWidth},${totalSvgHeight}
    L 0,${totalSvgHeight}
    Z
  `;

  // Path SVG de la línea neón verde superior
  const borderPath = `
    M 0,${flatY}
    L ${Math.max(0, left)},${flatY}
    C ${left + curveWidth * 0.25},${flatY} ${left + curveWidth * 0.22},${peakY} ${currentCenterX},${peakY}
    C ${right - curveWidth * 0.22},${peakY} ${right - curveWidth * 0.25},${flatY} ${Math.min(containerWidth, right)},${flatY}
    L ${containerWidth},${flatY}
  `;

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      style={[styles.wrapper, { height: totalSvgHeight, marginTop: -(18 + topPadding) }]}
    >
      {/* 🌊 SVG Wave Notch Background & Glowing Neon Top Line */}
      <Svg width={containerWidth} height={totalSvgHeight} style={styles.svg}>
        <Path d={bgPath} fill="#1D0B25" />
        <Path d={borderPath} fill="none" stroke="#8FD943" strokeWidth="2.5" />
      </Svg>

      {/* Botones de Pestañas */}
      <View
        style={[
          styles.tabsRow,
          {
            top: flatY,
            height: barHeight,
            paddingBottom: Math.max(insets.bottom, 6),
          },
        ]}
      >
        {visibleRoutes.map((route) => {
          const { options } = descriptors[route.key];
          const isFocused = state.routes[state.index]?.key === route.key;
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const color = isFocused ? '#8FD943' : '#FBF4E6';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={[
                styles.tabButton,
                { transform: [{ translateY: isFocused ? -8 : 0 }] },
              ]}
              activeOpacity={0.8}
            >
              {options.tabBarIcon &&
                options.tabBarIcon({
                  focused: isFocused,
                  color,
                  size: 22,
                })}
              <TextApp
                style={[
                  styles.tabLabel,
                  { color, opacity: isFocused ? 1 : 0.65 },
                ]}
                numberOfLines={1}
              >
                {label}
              </TextApp>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: '100%',
    marginTop: -18,
    backgroundColor: 'transparent',
    shadowColor: '#8FD943',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 20,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tabsRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '900',
    marginTop: 2,
  },
});
