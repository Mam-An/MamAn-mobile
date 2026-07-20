type Listener = () => void;
const pauseListeners: Listener[] = [];
const resumeListeners: Listener[] = [];

export const backgroundMusicControl = {

  pause() {
    pauseListeners.forEach(l => l());
  },

  resume() {
    resumeListeners.forEach(l => l());
  },
  onPause(listener: Listener) {
    pauseListeners.push(listener);
    return () => {
      const i = pauseListeners.indexOf(listener);
      if (i !== -1) pauseListeners.splice(i, 1);
    };
  },
  onResume(listener: Listener) {
    resumeListeners.push(listener);
    return () => {
      const i = resumeListeners.indexOf(listener);
      if (i !== -1) resumeListeners.splice(i, 1);
    };
  },
};
