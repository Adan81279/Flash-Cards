import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IS_WEARABLE } from '../utils/screen';
import { COLORS, SIZES } from '../constants/theme';

const TABS = [
  { key: 'deck-list', icon: 'albums', iconActive: 'albums', label: 'Mazos' },
  { key: 'statistics', icon: 'stats-chart-outline', iconActive: 'stats-chart', label: 'Estadísticas' },
  { key: 'history', icon: 'time-outline', iconActive: 'time', label: 'Historial' },
  { key: 'profile', icon: 'person-outline', iconActive: 'person', label: 'Perfil' },
];

const WEARABLE_TABS = [
  { key: 'deck-list', icon: 'albums', iconActive: 'albums', label: '' },
  { key: 'statistics', icon: 'stats-chart', iconActive: 'stats-chart', label: '' },
  { key: 'history', icon: 'time', iconActive: 'time', label: '' },
  { key: 'profile', icon: 'person', iconActive: 'person', label: '' },
];

export default function BottomTabNav({ activeScreen, onNavigate }) {
  const tabs = IS_WEARABLE ? WEARABLE_TABS : TABS;

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeScreen === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onNavigate(tab.key)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isActive ? tab.iconActive : tab.icon}
              size={IS_WEARABLE ? 22 : SIZES.iconSize}
              color={isActive ? COLORS.tabActive : COLORS.tabInactive}
            />
            {!IS_WEARABLE && (
              <Text
                style={[
                  styles.label,
                  { color: isActive ? COLORS.tabActive : COLORS.tabInactive },
                ]}
              >
                {tab.label}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: SIZES.tabHeight,
    paddingBottom: IS_WEARABLE ? 0 : 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: IS_WEARABLE ? 0 : 6,
  },
  label: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '500',
  },
});
