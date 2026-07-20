import { AppText as Text } from '../common/AppText';
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { FocusSessionType } from '../../types/focusSession.type';
import { formatCountdown } from '../../constants/focusSessions';
import { COLORS } from '../../constants/colors';
import { useTimeTheme } from '../../contexts/TimeThemeContext';
import { useTranslation } from 'react-i18next';

interface Props {
  remainingSeconds: number;
  totalSeconds: number;
  progress: number;
  sessionType: FocusSessionType;
  isPaused: boolean;
  colors?: any;
  isNight?: boolean;
}

export const FocusTimer: React.FC<Props> = ({
  remainingSeconds, totalSeconds, progress, sessionType, isPaused, colors: forcedColors, isNight: forcedIsNight,
}) => {
  const timeTheme = useTimeTheme();
  const colors = forcedColors || timeTheme.colors;
  const isNight = forcedIsNight ?? timeTheme.isNight;
  const { t } = useTranslation();

  const messages = t(`calmSpace.messages.${sessionType}`, { returnObjects: true }) as string[];
  const getRandomHint = () => messages[Math.floor(Math.random() * messages.length)];

  const [hint, setHint] = useState(() => getRandomHint());

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setHint((prev) => {
        let nextHint = getRandomHint();

        let attempts = 0;
        while (nextHint === prev && attempts < 5) {
          nextHint = getRandomHint();
          attempts++;
        }
        return nextHint;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [sessionType, isPaused, t]);

  const label = t(`calmSpace.${sessionType.toLowerCase()}Title`);
  const durationStr = `${totalSeconds / 60} ${t('calmSpace.minutes')}`;
  const sessionTitle = t('calmSpace.sessionTitleFormat', { label, duration: durationStr });
  
  const pct = Math.round(progress * 100);

  return (
    <View style={styles.wrapper}>

      <View style={styles.hintContainer}>
        <Text style={[styles.hint, isNight && { color: colors.textMuted }]}>"{hint}"</Text>
      </View>

      <Text style={[styles.sessionTitle, { color: colors.textMuted }]}>{sessionTitle}</Text>

      <Text style={[styles.countdown, { color: colors.text }]}>{formatCountdown(remainingSeconds)}</Text>

      <Text style={styles.statusDot}>
        {isPaused ? t('calmSpace.paused') : t('calmSpace.running')}
      </Text>

    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 5, paddingHorizontal: 28 },

  sessionTitle: {
    fontSize: 13,
    color: COLORS.text.muted,
    fontWeight: '500',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  countdown: {
    fontSize: 52,
    fontWeight: '200',
    color: COLORS.text.primary,
    letterSpacing: 3,
    fontVariant: ['tabular-nums'],
    lineHeight: 60,
  },
  statusDot: {
    fontSize: 12,
    color: COLORS.green.main,
    fontWeight: '600',
    letterSpacing: 0.4,
    marginTop: 2,
  },

  progressRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  barBg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.green.light,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: COLORS.green.main,
  },
  pctLabel: {
    fontSize: 12,
    color: COLORS.text.muted,
    fontWeight: '600',
    width: 32,
    textAlign: 'right',
  },

  hintContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
    minHeight: 44,
    justifyContent: 'center',
  },
  hint: {
    fontSize: 14,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
    fontWeight: '500',
  },
});
