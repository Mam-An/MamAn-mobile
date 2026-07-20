import { AppText as Text } from '../common/AppText';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Image } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { PlantStatus } from '../../types/plant.type';
import { COLORS } from '../../constants/colors';

const PLANT_SIZE = 200;

interface Props {
  progress: number;
  status?: PlantStatus;
  flowerType?: {
    imageUrl?: string;
    stageImages?: Partial<Record<PlantStatus, string>>;
  };
}

const STAGE_EMOJI: Partial<Record<PlantStatus, string>> = {
  SEED: '🌰', SPROUT: '🌱', GROWING: '🌿', BUDDING: '🌼', BLOOMING: '🌻',
};

export const GrowingPlant: React.FC<Props> = ({
  progress,
  status = 'GROWING',
  flowerType,
}) => {

  const breathAnim = useRef(new Animated.Value(1.0)).current;
  const glowOpacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(breathAnim,  { toValue: 1.13, duration: 2200, useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: 0.7,  duration: 2200, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(breathAnim,  { toValue: 1.0,  duration: 2200, useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: 0.2,  duration: 2200, useNativeDriver: true }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathAnim, glowOpacity]);

  const imageUrl =
    flowerType?.stageImages?.[status] ??
    flowerType?.imageUrl ??
    null;

  const CONTAINER = PLANT_SIZE + 48;

  return (
    <View style={[styles.wrapper, { width: CONTAINER + 20, height: CONTAINER + 20 }]}>

      <Animated.View
        style={{
          width: CONTAINER,
          height: CONTAINER,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: breathAnim }],
        }}
      >

        <Animated.View
          style={{
            position: 'absolute',
            width: CONTAINER,
            height: CONTAINER,
            borderRadius: CONTAINER / 2,
            backgroundColor: COLORS.green[200],
            opacity: glowOpacity,
          }}
        />

        <View style={{ position: 'absolute', width: PLANT_SIZE + 24, height: PLANT_SIZE + 24 }}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${PLANT_SIZE + 24} ${PLANT_SIZE + 24}`}>
            {/* Vòng nền mờ */}
            <Circle
              cx={(PLANT_SIZE + 24) / 2}
              cy={(PLANT_SIZE + 24) / 2}
              r={PLANT_SIZE / 2 + 6}
              stroke="rgba(255,255,255,0.2)"
              strokeWidth={4}
              fill="none"
            />
            {/* Vòng tiến trình */}
            <Circle
              cx={(PLANT_SIZE + 24) / 2}
              cy={(PLANT_SIZE + 24) / 2}
              r={PLANT_SIZE / 2 + 6}
              stroke={COLORS.green.main}
              strokeWidth={6}
              fill="none"
              strokeDasharray={2 * Math.PI * (PLANT_SIZE / 2 + 6)}
              strokeDashoffset={2 * Math.PI * (PLANT_SIZE / 2 + 6) * (1 - Math.max(0, Math.min(1, progress)))}
              strokeLinecap="round"
              transform={`rotate(-90 ${(PLANT_SIZE + 24) / 2} ${(PLANT_SIZE + 24) / 2})`}
            />
          </Svg>
        </View>

        {/* Ảnh hoặc emoji */}
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={{
              width: PLANT_SIZE,
              height: PLANT_SIZE,
              borderRadius: PLANT_SIZE / 2,
              borderWidth: 3,
              borderColor: 'rgba(255,255,255,0.6)',
            }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: PLANT_SIZE,
              height: PLANT_SIZE,
              borderRadius: PLANT_SIZE / 2,
              backgroundColor: COLORS.green[50],
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 3,
              borderColor: COLORS.green.light,
            }}
          >
            <Text style={{ fontSize: PLANT_SIZE * 0.42 }}>
              {STAGE_EMOJI[status] ?? '🌿'}
            </Text>
          </View>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
