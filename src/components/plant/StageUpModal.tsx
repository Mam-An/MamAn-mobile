import React, { useEffect, useRef } from 'react';
import {
  Modal, View, StyleSheet, Animated, TouchableWithoutFeedback, Text as RNText, TouchableOpacity
} from 'react-native';
import { AppText as Text } from '../common/AppText';
import { PlantStatus } from '../../types/plant.type';
import { PLANT_STAGES } from '../../constants/plantStages';
import { COLORS } from '../../constants/colors';
import { useTimeTheme } from '../../contexts/TimeThemeContext';

// ── Confetti particle ─────────────────────────────────────────────────────────
const CONFETTI_COLORS = ['#A8D5BA', '#B5E3C4', '#FFE0A3', '#D4EDDA', '#C3E6CB', '#FFF3CD', '#D1ECF1', '#BEE5EB'];

const ConfettiParticle: React.FC<{ delay: number; color: string; startX: number }> = ({
  delay, color, startX,
}) => {
  const translateY = useRef(new Animated.Value(-20)).current;
  const translateX = useRef(new Animated.Value(startX)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 320, duration: 1400, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: startX + (Math.random() - 0.5) * 140, duration: 1400, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 3, duration: 1400, useNativeDriver: true }),
      ]),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  const spin = rotate.interpolate({ inputRange: [0, 3], outputRange: ['0deg', '1080deg'] });

  return (
    <Animated.View
      style={[
        confettiStyles.particle,
        {
          backgroundColor: color,
          transform: [{ translateY }, { translateX }, { rotate: spin }, { scale }],
          opacity,
        },
      ]}
    />
  );
};

const confettiStyles = StyleSheet.create({
  particle: {
    position: 'absolute',
    top: 0,
    width: 8,
    height: 8,
    borderRadius: 2,
  },
});

const EMOJI_MAP: Record<PlantStatus, string> = {
  SEED: '🌰',
  SPROUT: '🌱',
  GROWING: '🌿',
  BUDDING: '🌼',
  BLOOMING: '🌻',
  RESTING: '🍂',
};

// ── Floating emoji particle ─────────────────────────────────────────
const FloatParticle: React.FC<{ emoji: string; startX: number; delay: number }> = ({
  emoji, startX, delay,
}) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1.2, friction: 3, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -120, duration: 1400, useNativeDriver: true }),
      ]),
      Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[
      floatStyles.particle,
      { transform: [{ translateY }, { translateX: startX }, { scale }], opacity },
    ]}>
      <RNText style={floatStyles.emoji}>{emoji}</RNText>
    </Animated.View>
  );
};

const floatStyles = StyleSheet.create({
  particle: { position: 'absolute', bottom: 40 },
  emoji: { fontSize: 24 },
});

export interface StageUpModalProps {
  visible: boolean;
  newStage: PlantStatus;
  plantName?: string;
  onClose: () => void;
}

export const StageUpModal: React.FC<StageUpModalProps> = ({
  visible, newStage, plantName = 'cây của bạn', onClose,
}) => {
  const { colors } = useTimeTheme();
  const cardScale = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const charBounce = useRef(new Animated.Value(0)).current;
  const charScale = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(20)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      cardScale.setValue(0);
      cardOpacity.setValue(0);
      charBounce.setValue(30);
      charScale.setValue(0);
      textFade.setValue(0);
      textSlide.setValue(20);
      glowAnim.setValue(0);

      Animated.parallel([
        Animated.spring(cardScale, { toValue: 1, friction: 5, tension: 100, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        // Trì hoãn hiện text 250ms để đợi mascot load xong
        Animated.sequence([
          Animated.delay(250),
          Animated.parallel([
            Animated.timing(textFade, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(textSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
          ])
        ])
      ]).start(() => {
        Animated.parallel([
          Animated.spring(charScale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
          Animated.spring(charBounce, { toValue: 0, friction: 5, tension: 80, useNativeDriver: true }),
        ]).start(() => {
          Animated.loop(
            Animated.sequence([
              Animated.timing(charBounce, { toValue: -8, duration: 600, useNativeDriver: true }),
              Animated.timing(charBounce, { toValue: 0, duration: 600, useNativeDriver: true }),
            ]),
          ).start();
        });

        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
            Animated.timing(glowAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
          ]),
        ).start();
      });
    }
  }, [visible]);

  const glowScale = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.6] });

  const stageLabel = PLANT_STAGES[newStage]?.label ?? newStage;
  const stageEmoji = EMOJI_MAP[newStage] ?? '✨';

  const floatEmojis = Array.from({ length: 8 }, (_, i) => ({
    emoji: stageEmoji,
    startX: (i - 3.5) * 25,
    delay: i * 100,
  }));

  const confettiItems = Array.from({ length: 25 }, (_, i) => ({
    delay: i * 50,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    startX: (i - 12) * 18,
  }));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.card, 
                { 
                  backgroundColor: colors.surface,
                  transform: [{ scale: cardScale }], 
                  opacity: cardOpacity 
                }
              ]}
            >
              <View style={styles.confettiContainer} pointerEvents="none">
                {confettiItems.map((c, i) => (
                  <ConfettiParticle key={i} delay={c.delay} color={c.color} startX={c.startX} />
                ))}
              </View>

              <View style={styles.floatContainer} pointerEvents="none">
                {floatEmojis.map((f, i) => (
                  <FloatParticle key={i} emoji={f.emoji} startX={f.startX} delay={f.delay} />
                ))}
              </View>

              <View style={styles.characterContainer}>
                <Animated.View style={[styles.glow, { transform: [{ scale: glowScale }], opacity: glowOpacity }]} />
                <Animated.Image
                  source={require('../../../assets/happy.png')}
                  style={[
                    styles.character,
                    { 
                      transform: [{ translateY: charBounce }, { scale: charScale }],
                      borderColor: colors.surface,
                      backgroundColor: colors.surface
                    },
                  ]}
                  resizeMode="cover"
                />
              </View>

              <Animated.View
                style={[
                  styles.textContainer,
                  { opacity: textFade, transform: [{ translateY: textSlide }] },
                ]}
              >
                <Text style={[styles.title, { color: colors.text }]}>Tuyệt vời quá! 🎉</Text>
                <Text style={[styles.message, { color: colors.textMuted }]}>
                  <Text style={[styles.highlight, { color: colors.primary }]}>{plantName}</Text> của bạn vừa lớn thêm một chút rồi nè!
                </Text>
                
                <View style={[styles.stageBox, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
                  <RNText style={styles.stageEmoji}>{stageEmoji}</RNText>
                  <Text style={[styles.stageName, { color: colors.text }]}>Giai đoạn: {stageLabel}</Text>
                </View>

                <Text style={[styles.subMessage, { color: colors.textMuted }]}>
                  Cảm ơn bạn đã luôn chăm sóc và đồng hành cùng Mầm An nhé.
                </Text>
              </Animated.View>

              <TouchableOpacity style={[styles.continueBtn, { backgroundColor: colors.primary }]} onPress={onClose}>
                <Text style={[styles.continueText, { color: colors.surface }]}>Tiếp tục hành trình 🌿</Text>
              </TouchableOpacity>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FDFFFE',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
    width: 320,
    gap: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 16,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 28,
  },
  floatContainer: {
    position: 'absolute',
    bottom: 150,
    alignItems: 'center',
    width: '100%',
  },
  characterContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  glow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.green.light,
  },
  character: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: '#fff',
    zIndex: 1,
  },
  textContainer: {
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.green.dark,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  highlight: {
    fontWeight: '700',
    color: COLORS.green.main,
  },
  stageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FAF4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#C8E6D4',
  },
  stageEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  stageName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.green.dark,
  },
  subMessage: {
    fontSize: 13,
    color: COLORS.text.muted,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 4,
  },
  continueBtn: {
    backgroundColor: COLORS.green.main,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
