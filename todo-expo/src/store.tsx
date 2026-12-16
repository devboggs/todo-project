import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData, Task } from './types';
import { cancelTaskNotification, syncBadgeCount, syncTaskNotification } from './notifications';
import { CURRENT_SCHEMA_VERSION, DEFAULT_SETTINGS, migrateData, reducer, seed, type Action } from './storeLogic';
import { playCompleteChime } from './sound';

export { CURRENT_SCHEMA_VERSION, DEFAULT_SETTINGS, SMART, getMyDaySuggestions, groupPlannedTasks, inSmart, isAttachmentWithinLimit, migrateData, reducer, searchTasks, seed, sortTasks, type Action } from './storeLogic';

const KEY = 'todo-mvp-v1';
const Ctx = createContext<{ data: AppData; dispatch: React.Dispatch<Action>; ready: boolean } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, rawDispatch] = useReducer(reducer, { lists: [], tasks: [], settings: DEFAULT_SETTINGS });
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    (async () => {
      let parsed: AppData | null = null;
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          parsed = migrateData(JSON.parse(raw));
        }
      } catch {
        parsed = null;
      }
      rawDispatch({ type: 'load', data: parsed ?? seed() });
      loaded.current = true;
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (loaded.current) {
      AsyncStorage.setItem(KEY, JSON.stringify({ ...data, schemaVersion: CURRENT_SCHEMA_VERSION })).catch(() => {});
      void syncBadgeCount(data.tasks, (data.settings ?? DEFAULT_SETTINGS).badgeMode);
    }
  }, [data]);

  const dispatch = useCallback((a: Action) => {
    const prev = dataRef.current;
    rawDispatch(a);

    if (a.type === 'deleteTask') {
      const target = prev.tasks.find(t => t.id === a.id);
      if (target?.notificationId) void cancelTaskNotification(target.notificationId);
      return;
    }

    if (a.type === 'deleteList') {
      prev.tasks.filter(t => t.listId === a.id && t.notificationId).forEach(t => void cancelTaskNotification(t.notificationId));
      return;
    }

    if (a.type === 'toggleDone') {
      const nextState = reducer(prev, a);
      const oldTask = prev.tasks.find(t => t.id === a.id);
      const updatedTask = nextState.tasks.find(t => t.id === a.id);
      if (oldTask && !oldTask.done) {
        playCompleteChime((prev.settings ?? DEFAULT_SETTINGS).soundOnComplete);
      }
      if (oldTask?.notificationId && updatedTask?.done) void cancelTaskNotification(oldTask.notificationId);
      if (updatedTask && !updatedTask.done && updatedTask.reminder) {
        void syncTaskNotification(updatedTask).then(nid => {
          if (nid !== updatedTask.notificationId) rawDispatch({ type: 'updateTask', id: updatedTask.id, patch: { notificationId: nid } });
        });
      }
      return;
    }

    if (a.type === 'updateTask') {
      const keys = Object.keys(a.patch);
      if (keys.length === 1 && keys[0] === 'notificationId') return;
      if ('reminder' in a.patch || 'due' in a.patch || 'title' in a.patch || 'done' in a.patch) {
        const current = prev.tasks.find(t => t.id === a.id);
        if (!current) return;
        const merged: Task = { ...current, ...a.patch };
        void syncTaskNotification(merged).then(nid => {
          if (nid !== merged.notificationId) rawDispatch({ type: 'updateTask', id: merged.id, patch: { notificationId: nid } });
        });
      }
    }
  }, []);

  return <Ctx.Provider value={{ data, dispatch, ready }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
}
