import { CalmMusicTrack } from '../api/calmMusicApi';
import { FocusSessionOption } from '../types/focusSession.type';

interface PendingSession {
  option?: FocusSessionOption;
  duration?: number;
  selectedTrack: CalmMusicTrack | null;
  zenPlantId?: string | null;
  confirmed: boolean;
  isUpdateOnly?: boolean;
}

let _store: PendingSession | null = null;

export const calmSessionStore = {

  setPending(option: FocusSessionOption, duration: number) {
    _store = { option, duration, selectedTrack: null, zenPlantId: null, confirmed: false, isUpdateOnly: false };
  },

  setUpdateOnly(currentTrack: CalmMusicTrack | null) {
    _store = { selectedTrack: currentTrack, confirmed: false, isUpdateOnly: true };
  },

  setZenPlantId(id: string | null) {
    if (_store) _store.zenPlantId = id;
  },

  setTrack(track: CalmMusicTrack | null) {
    if (_store) {
      _store.selectedTrack = track;
    } else {
      _store = { selectedTrack: track, confirmed: false, isUpdateOnly: true };
    }
  },

  confirm() {
    if (_store) _store.confirmed = true;
  },
  get(): PendingSession | null { return _store; },
  clear() { _store = null; },
};
