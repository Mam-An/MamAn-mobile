import '../src/i18n';
import React, { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/contexts/AuthContext';
import { TimeThemeProvider } from '../src/contexts/TimeThemeContext';
import { LanguageProvider } from '../src/contexts/LanguageContext';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { requestNotificationPermission } from '../src/services/pushNotification.service';
import * as Updates from 'expo-updates';
import * as NavigationBar from 'expo-navigation-bar';
import { backgroundMusicControl } from '../src/utils/backgroundMusicControl';
import { useTranslation } from 'react-i18next';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

export default function RootLayout() {

  const player = useAudioPlayer(
    require('../assets/music/sound1.mp3'),
  );

  useEffect(() => {
    let isMounted = true;
    async function setupAudio() {
      try {
        await setAudioModeAsync({ playsInSilentMode: true });
        if (isMounted) {
          player.loop = true;
          player.volume = 0.3;

          if (!player.playing) {
            player.play();
          }
        }
      } catch (e) {
        console.warn('Error setting up background music:', e);
      }
    }
    setupAudio();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'android') {
      if (NavigationBar && typeof NavigationBar.setVisibilityAsync === 'function') {
        NavigationBar.setVisibilityAsync('hidden').catch(() => { });
      }
    }
  }, []);

  useEffect(() => {
    requestNotificationPermission().catch(() => { });
  }, []);

  useEffect(() => {
    const updateId = Updates.updateId ?? 'embedded (chưa có OTA update)';
    const createdAt = Updates.createdAt?.toISOString() ?? 'N/A';
    console.log(`[App] Update ID: ${updateId}`);
    console.log(`[App] Created at: ${createdAt}`);
    console.log(`[App] Channel: ${Updates.channel ?? 'N/A'}`);

    async function checkForUpdates() {
      try {

        if (__DEV__) return;

        console.log('[App] Checking for OTA updates...');
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          console.log('[App] Update available! Downloading...');
          await Updates.fetchUpdateAsync();
          console.log('[App] Download completed. Reloading app...');

          await Updates.reloadAsync();
        } else {
          console.log('[App] App is up to date.');
        }
      } catch (e) {
        console.warn('[App] Error checking for updates:', e);
      }
    }

    checkForUpdates();
  }, []);

  useEffect(() => {
    const unsubPause = backgroundMusicControl.onPause(() => { try { player.pause(); } catch { } });
    const unsubResume = backgroundMusicControl.onResume(() => { try { player.play(); } catch { } });
    return () => { unsubPause(); unsubResume(); };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      focusManager.setFocused(nextAppState === 'active');
      if (nextAppState === 'active') {
        if (!player.playing) {
          player.play();
        }
      } else {
        player.pause();
      }
    });
    return () => subscription.remove();
  }, []);

  const { t } = useTranslation();

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider queryClient={queryClient}>
          <TimeThemeProvider>
            <LanguageProvider>
              <StatusBar style="auto" />
              <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="login" />
                <Stack.Screen name="register" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="calm-space" />
                <Stack.Screen name="music-select" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen
                  name="notifications"
                  options={{
                    headerShown: true,
                    title: t('notifications.title'),
                    presentation: 'modal',
                    headerStyle: { backgroundColor: '#F7FBF7' },
                    headerTintColor: '#1A2E1A',
                    headerShadowVisible: false,
                  }}
                />
              </Stack>
            </LanguageProvider>
          </TimeThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
