import React, { useEffect, useRef, useMemo, useState } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

function generateStars(count: number) {
  const stars: { x: number; y: number; size: number; opacity: number }[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * SCREEN_W,
      y: Math.random() * SCREEN_H,
      size: Math.random() * 2.5 + 1.5,
      opacity: Math.random() * 0.35 + 0.15,
    });
  }
  return stars;
}

const TwinklingStar: React.FC<{ star: { x: number; y: number; size: number; opacity: number } }> = ({ star }) => {
  const anim = useRef(new Animated.Value(star.opacity)).current;

  useEffect(() => {

    if (Math.random() > 0.4) {

      const startDelay = Math.random() * 3000;
      setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: star.opacity * 0.1,
              duration: 800 + Math.random() * 1500,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: star.opacity * 1.5,
              duration: 800 + Math.random() * 1500,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }, startDelay);
    }
  }, []);

  return (
    <Animated.View
      style={[
        styles.star,
        {
          left: star.x,
          top: star.y,
          width: star.size,
          height: star.size,
          borderRadius: star.size / 2,
          opacity: anim,
        },
      ]}
    />
  );
};

const ShootingStar: React.FC<{ minInterval: number; maxInterval: number; initialDelay: number }> = ({
  minInterval, maxInterval, initialDelay
}) => {
  const shootingAnim = useRef(new Animated.Value(0)).current;
  const shootingOpacity = useRef(new Animated.Value(0)).current;
  const shootingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [startPos, setStartPos] = useState({ x: -100, y: -100 });

  const animateShooting = () => {

    setStartPos({
      x: SCREEN_W * 0.5 + Math.random() * SCREEN_W * 0.5,
      y: SCREEN_H * 0.05 + Math.random() * SCREEN_H * 0.25,
    });

    shootingAnim.setValue(0);
    shootingOpacity.setValue(0);

    Animated.sequence([

      Animated.timing(shootingOpacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),

      Animated.parallel([
        Animated.timing(shootingAnim, {
          toValue: 1,
          duration: 1050,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(800),
          Animated.timing(shootingOpacity, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  };

  const scheduleNextShooting = () => {
    const delay = minInterval + Math.random() * (maxInterval - minInterval);
    shootingTimeoutRef.current = setTimeout(() => {
      animateShooting();
      scheduleNextShooting();
    }, delay);
  };

  useEffect(() => {

    shootingTimeoutRef.current = setTimeout(() => {
      animateShooting();
      scheduleNextShooting();
    }, initialDelay);

    return () => {
      if (shootingTimeoutRef.current) clearTimeout(shootingTimeoutRef.current);
    };
  }, []);

  const travelX = -250;
  const travelY = 150;

  const translateX = shootingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travelX],
  });
  const translateY = shootingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travelY],
  });

  return (
    <Animated.View
      style={[
        styles.shooting,
        {
          left: startPos.x,
          top: startPos.y,
          opacity: shootingOpacity,
          transform: [{ translateX }, { translateY }, { rotate: '-25deg' }],
        },
      ]}
    />
  );
};

interface Props {
  intensity?: 'low' | 'normal';
}

export const NightSkyOverlay: React.FC<Props> = ({ intensity = 'normal' }) => {
  const starCount = intensity === 'low' ? 70 : 150;

  const minInterval = intensity === 'low' ? 10_000 : 5_000;
  const maxInterval = intensity === 'low' ? 25_000 : 15_000;

  const shootingStarsCount = intensity === 'low' ? 2 : 4;

  const stars = useMemo(() => generateStars(starCount), []);

  const shootingStars = useMemo(() => {
    return Array.from({ length: shootingStarsCount }).map((_, i) => (
      <ShootingStar
        key={`shooting-${i}`}
        minInterval={minInterval}
        maxInterval={maxInterval}

        initialDelay={2000 + Math.random() * 8000 + i * 3000}
      />
    ));
  }, [shootingStarsCount, minInterval, maxInterval]);

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 0, elevation: 0 }]} pointerEvents="none">
      {/* Sao lấp lánh */}
      {stars.map((s, i) => (
        <TwinklingStar key={`star-${i}`} star={s} />
      ))}

      {/* Sao băng */}
      {shootingStars}
    </View>
  );
};

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  shooting: {
    position: 'absolute',
    width: 80,
    height: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
});
