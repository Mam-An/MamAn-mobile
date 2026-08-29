import { AppText as Text } from '../../src/components/common/AppText';
import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { StyleSheet, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../src/constants/colors';
import { useAuth } from '../../src/hooks/useAuth';
import { useTimeTheme } from '../../src/contexts/TimeThemeContext';
import { LoadingView } from '../../src/components/common/LoadingView';
import { useTranslation } from 'react-i18next';

function TabIconEmoji({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <Text style={[styles.emoji, focused && styles.emojiActive]}>{emoji}</Text>
  );
}

export default function TabsLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const { colors, isNight } = useTimeTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  if (isLoading) return <LoadingView />;
  if (!isAuthenticated) return <Redirect href="/login" />;

  const tabBarHeight = 56 + insets.bottom;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            height: tabBarHeight,
            paddingBottom: insets.bottom + 4,
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        ],
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../../assets/image1.png')}
              style={[
                { width: 24, height: 24, borderRadius: 12, opacity: 0.5 },
                focused && { opacity: 1 }
              ]}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: t('tabs.tasks'),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../../assets/task.png')}
              style={[
                { width: 24, height: 24, opacity: 0.5 },
                focused && { opacity: 1 }
              ]}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="timeline"
        options={{
          title: t('tabs.realPlant'),
          tabBarIcon: ({ focused }) => (
            <TabIconEmoji emoji="📸" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: t('tabs.community'),
          tabBarIcon: ({ focused }) => (
            <TabIconEmoji emoji="🌻" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="companion"
        options={{
          title: '🤝 Bạn Cây',
          tabBarIcon: ({ focused }) => (
            <TabIconEmoji emoji="🤝" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: t('tabs.journal'),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../../assets/diary.png')}
              style={[
                { width: 24, height: 24, opacity: 0.5 },
                focused && { opacity: 1 }
              ]}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../../assets/profile.png')}
              style={[
                { width: 24, height: 24, opacity: 0.5 },
                focused && { opacity: 1 }
              ]}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tabItem: {
    paddingTop: 2,
  },
  emoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  emojiActive: {
    opacity: 1,
  },
});
