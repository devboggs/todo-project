import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { addDays, todayISO } from './dates';
import type { BadgeMode, Task } from './types';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Parse YYYY-MM-DD + HH:mm into a future local Date, or null if not schedulable. */
export function computeTriggerDate(due: string, reminder: string, now = new Date()): Date | null {
  if (!reminder || !/^\d{2}:\d{2}$/.test(reminder)) return null;
  const [hh, mm] = reminder.split(':').map(Number);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;

  const baseISO = due || todayISO();
  const [y, m, d] = baseISO.split('-').map(Number);
  const target = new Date(y, m - 1, d, hh, mm, 0, 0);

  // If no explicit due date was chosen and today's time already passed, schedule for tomorrow.
  if (!due && target <= now) {
    const [ny, nm, nd] = addDays(baseISO, 1).split('-').map(Number);
    return new Date(ny, nm - 1, nd, hh, mm, 0, 0);
  }
  return target > now ? target : null;
}

export async function cancelTaskNotification(notificationId?: string): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore if already fired or missing
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

/** Cancel any existing notification for `task` and schedule a fresh one if active. */
export async function syncTaskNotification(task: Task): Promise<string | undefined> {
  await cancelTaskNotification(task.notificationId);
  if (Platform.OS === 'web' || task.done || !task.reminder) return undefined;

  const date = computeTriggerDate(task.due, task.reminder);
  if (!date) return undefined;

  const granted = await requestNotificationPermission();
  if (!granted) return undefined;

  try {
    return await Notifications.scheduleNotificationAsync({
      content: { title: task.title || 'Task reminder', body: task.note ? task.note.slice(0, 120) : 'Reminder' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
    });
  } catch {
    return undefined;
  }
}

export async function syncBadgeCount(tasks: Task[], mode: BadgeMode): Promise<void> {
  if (Platform.OS === 'web') return;
  const today = todayISO();
  const count =
    mode === 'off'
      ? 0
      : mode === 'myday'
        ? tasks.filter(t => !t.done && t.myDayDate === today).length
        : tasks.filter(t => !t.done && !!t.due && t.due <= today).length;
  try {
    await Notifications.setBadgeCountAsync(count);
  } catch {
    // Ignore on unsupported environments
  }
}
