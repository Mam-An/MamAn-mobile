import { AppText as Text } from '../common/AppText';
import React from 'react';
import { Modal, View, TouchableOpacity, StyleSheet } from 'react-native';
import { FocusSessionOption, FocusSessionStatus } from '../../types/focusSession.type';
import { VirtualPlant } from '../../types/plant.type';
import { COLORS } from '../../constants/colors';
import { useTimeTheme } from '../../contexts/TimeThemeContext';
import { Image } from 'react-native';
import { useTranslation } from 'react-i18next';

const MASCOT_IMAGES = {
  happy: require('../../../assets/happy.png'),
  thinking: require('../../../assets/thinking.png'),
};

interface Props {
  visible: boolean;
  status: FocusSessionStatus;
  option: FocusSessionOption | null;
  actualRewardAmount: number;
  actualGrowthReward: number;
  plant?: VirtualPlant | null;
  onGoHome: () => void;
  onResume?: () => void;
}

export const FocusCompleteModal: React.FC<Props> = ({
  visible, status, option, actualRewardAmount, actualGrowthReward,
  plant, onGoHome, onResume,
}) => {
  const { t } = useTranslation();
  const { colors } = useTimeTheme();
  if (!option) return null;

  const isComplete = status === 'COMPLETED';
  const isPartial = status === 'PARTIAL';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.mascotWrap, { backgroundColor: colors.surfaceSoft }]}>
            <Image
              source={isComplete ? MASCOT_IMAGES.happy : MASCOT_IMAGES.thinking}
              style={styles.mascotImg}
              resizeMode="contain"
            />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {isComplete
              ? t('calmSpace.completeModal.titleComplete')
              : t('calmSpace.completeModal.titlePartial')}
          </Text>

          <Text style={[styles.message, { color: colors.text }]}>
            {isComplete
              ? t(`calmSpace.completeModal.msg${option.type.charAt(0) + option.type.slice(1).toLowerCase()}`)
              : t('calmSpace.completeModal.messagePartial')}
          </Text>

          {(isComplete || isPartial) && actualRewardAmount > 0 && (
            <View style={[styles.rewardBox, { backgroundColor: colors.surfaceSoft }]}>
              <Text style={[styles.rewardTitle, { color: colors.textMuted }]}>{t('calmSpace.completeModal.rewardTitle')}</Text>
              <Text style={[styles.rewardValue, { color: colors.primary }]}>
                +{actualRewardAmount} {option.rewardResource}
              </Text>
              <Text style={styles.rewardGrowth}>
                +{actualGrowthReward} {t('calmSpace.completeModal.rewardGrowth')}
              </Text>
            </View>
          )}

          {!isComplete && onResume && (
            <TouchableOpacity style={[styles.btnResume, { backgroundColor: colors.primary }]} onPress={onResume}>
              <Text style={styles.btnResumeText}>{t('calmSpace.completeModal.btnResume')}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.btnHome, { borderColor: colors.border }]} onPress={onGoHome}>
            <Text style={[styles.btnHomeText, { color: colors.textMuted }]}>
              {isComplete ? t('calmSpace.completeModal.btnHome') : t('calmSpace.completeModal.btnEnd')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  sheet: {
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    gap: 16,
    elevation: 10, shadowColor: '#000',
    shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
  },
  mascotWrap: {
    width: 100, height: 100,
    marginTop: -50, marginBottom: 8,
    borderRadius: 50,
    justifyContent: 'center', alignItems: 'center',
    elevation: 5, shadowColor: '#000',
    shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
  mascotImg: { width: 90, height: 90 },
  title: {
    fontSize: 20, fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    textAlign: 'center', lineHeight: 24,
  },
  rewardBox: {
    borderRadius: 16,
    paddingVertical: 16, paddingHorizontal: 24,
    alignItems: 'center',
    gap: 4,
    width: '100%',
  },
  rewardTitle: { fontSize: 12, fontWeight: '500' },
  rewardValue: { fontSize: 22, fontWeight: '800' },
  rewardGrowth: { fontSize: 13, color: COLORS.green.main, fontWeight: '600' },
  btnResume: {
    width: '100%', height: 50,
    borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  btnResumeText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnHome: {
    width: '100%', height: 46,
    borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5,
  },
  btnHomeText: { fontWeight: '600', fontSize: 14 },
});
