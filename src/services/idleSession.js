export const IDLE_SESSION_TIMEOUT_MS = 60 * 60 * 1000;

const LAST_ACTIVITY_STORAGE_PREFIX = "kalahari:last-activity:";
const ACTIVITY_PERSIST_INTERVAL_MS = 1000;

export function getIdleSessionStorageKey(userId) {
  return `${LAST_ACTIVITY_STORAGE_PREFIX}${userId}`;
}

export function readIdleSessionLastActivity(storage, userId) {
  const value = Number(storage.getItem(getIdleSessionStorageKey(userId)));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function isIdleSessionExpired(lastActivityAt, now = Date.now()) {
  return (
    !Number.isFinite(lastActivityAt) ||
    now - lastActivityAt >= IDLE_SESSION_TIMEOUT_MS
  );
}

export function clearIdleSessionActivity(storage, userId) {
  storage.removeItem(getIdleSessionStorageKey(userId));
}

export function startIdleSessionMonitor({
  userId,
  onIdle,
  windowRef = window,
  now = Date.now,
}) {
  const storage = windowRef.localStorage;
  const key = getIdleSessionStorageKey(userId);
  let lastActivityAt = readIdleSessionLastActivity(storage, userId);
  let lastPersistedAt = lastActivityAt;
  let timerId = null;
  let stopped = false;

  if (lastActivityAt === null) {
    lastActivityAt = now();
    lastPersistedAt = lastActivityAt;
    storage.setItem(key, String(lastActivityAt));
  }

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (timerId !== null) windowRef.clearTimeout(timerId);
    windowRef.removeEventListener("pointerdown", handleActivity);
    windowRef.removeEventListener("keydown", handleActivity);
    windowRef.removeEventListener("touchstart", handleActivity);
    windowRef.removeEventListener("scroll", handleActivity);
    windowRef.removeEventListener("wheel", handleActivity);
    windowRef.removeEventListener("storage", handleStorage);
    windowRef.document.removeEventListener("visibilitychange", handleVisibility);
  };

  const expire = () => {
    if (stopped) return;
    stop();
    clearIdleSessionActivity(storage, userId);
    void onIdle();
  };

  const scheduleExpiry = () => {
    if (stopped) return;
    if (timerId !== null) windowRef.clearTimeout(timerId);

    const storedActivityAt = readIdleSessionLastActivity(storage, userId);
    if (storedActivityAt !== null) {
      lastActivityAt = Math.max(lastActivityAt, storedActivityAt);
    }

    const remaining = lastActivityAt + IDLE_SESSION_TIMEOUT_MS - now();
    if (remaining <= 0) {
      expire();
      return;
    }
    timerId = windowRef.setTimeout(scheduleExpiry, remaining);
  };

  function handleActivity() {
    if (stopped) return;
    lastActivityAt = now();
    if (lastActivityAt - lastPersistedAt >= ACTIVITY_PERSIST_INTERVAL_MS) {
      storage.setItem(key, String(lastActivityAt));
      lastPersistedAt = lastActivityAt;
    }
    scheduleExpiry();
  }

  function handleStorage(event) {
    if (event.key !== key) return;
    const storedActivityAt = Number(event.newValue);
    if (Number.isFinite(storedActivityAt) && storedActivityAt > lastActivityAt) {
      lastActivityAt = storedActivityAt;
      lastPersistedAt = storedActivityAt;
    }
    scheduleExpiry();
  }

  function handleVisibility() {
    if (windowRef.document.visibilityState === "visible") scheduleExpiry();
  }

  windowRef.addEventListener("pointerdown", handleActivity, { passive: true });
  windowRef.addEventListener("keydown", handleActivity);
  windowRef.addEventListener("touchstart", handleActivity, { passive: true });
  windowRef.addEventListener("scroll", handleActivity, { passive: true });
  windowRef.addEventListener("wheel", handleActivity, { passive: true });
  windowRef.addEventListener("storage", handleStorage);
  windowRef.document.addEventListener("visibilitychange", handleVisibility);
  scheduleExpiry();

  return stop;
}
