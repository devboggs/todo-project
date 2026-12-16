import React from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, UIManager, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Task } from '../types';
import { label, todayISO } from '../dates';
import { cardShadow, getPalette } from '../theme';
import { DEFAULT_SETTINGS, useStore } from '../store';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function animateLayout() {
  if (Platform.OS !== 'web') {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }
}

export function Check({ done, accent, onPress }: { done: boolean; accent?: string; onPress: () => void }) {
  const { data } = useStore();
  const pal = getPalette((data.settings ?? DEFAULT_SETTINGS).darkMode);
  const color = accent ?? pal.accent;
  return (
    <Pressable
      onPress={() => { animateLayout(); onPress(); }}
      hitSlop={8}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      style={[s.chk, { borderColor: color }, done && { backgroundColor: color }]}
    >
      {done ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
    </Pressable>
  );
}

export function Star({ on, accent, onPress }: { on: boolean; accent?: string; onPress: () => void }) {
  const { data } = useStore();
  const pal = getPalette((data.settings ?? DEFAULT_SETTINGS).darkMode);
  return (
    <Pressable onPress={() => { animateLayout(); onPress(); }} hitSlop={8} accessibilityLabel={on ? 'Remove importance' : 'Mark important'}>
      <Ionicons name={on ? 'star' : 'star-outline'} size={20} color={on ? (accent ?? pal.accent) : pal.star} />
    </Pressable>
  );
}

export function TaskRow({ task, accent, onOpen }: { task: Task; accent?: string; onOpen: () => void }) {
  const { data, dispatch } = useStore();
  const pal = getPalette((data.settings ?? DEFAULT_SETTINGS).darkMode);
  const listName = data.lists.find(l => l.id === task.listId)?.name ?? '';
  const overdue = !!task.due && task.due < todayISO() && !task.done;
  const doneSteps = task.steps.filter(x => x.done).length;
  const attCount = task.attachments?.length ?? 0;

  return (
    <View style={[s.row, { backgroundColor: pal.card }, cardShadow]}>
      <Check done={task.done} accent={accent} onPress={() => dispatch({ type: 'toggleDone', id: task.id })} />
      <Pressable style={{ flex: 1 }} onPress={onOpen}>
        <Text style={[s.title, { color: pal.text }, task.done && s.doneText]}>{task.title}</Text>
        <View style={s.metaRow}>
          {!!listName && <Text style={[s.meta, { color: pal.muted }]}>{listName}</Text>}
          {!!task.due && (
            <View style={s.metaItem}>
              <Ionicons name="calendar-outline" size={11} color={overdue ? pal.danger : pal.muted} />
              <Text style={[s.meta, { color: overdue ? pal.danger : pal.muted }]}>{label(task.due)}</Text>
            </View>
          )}
          {!!task.repeat && (
            <View style={s.metaItem}>
              <Ionicons name="repeat-outline" size={12} color={pal.muted} />
              <Text style={[s.meta, { color: pal.muted }]}>{task.repeat}</Text>
            </View>
          )}
          {task.steps.length > 0 && (
            <View style={s.metaItem}>
              <Ionicons name="checkbox-outline" size={11} color={pal.muted} />
              <Text style={[s.meta, { color: pal.muted }]}>{doneSteps} of {task.steps.length}</Text>
            </View>
          )}
          {!!task.reminder && <Ionicons name="notifications-outline" size={11} color={pal.muted} />}
          {attCount > 0 && (
            <View style={s.metaItem}>
              <Ionicons name="attach-outline" size={12} color={pal.muted} />
              <Text style={[s.meta, { color: pal.muted }]}>{attCount}</Text>
            </View>
          )}
        </View>
      </Pressable>
      <Star on={task.important} accent={accent} onPress={() => dispatch({ type: 'updateTask', id: task.id, patch: { important: !task.important } })} />
    </View>
  );
}

const s = StyleSheet.create({
  row: { borderRadius: 10, padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 12 },
  chk: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15 },
  doneText: { textDecorationLine: 'line-through', color: '#999' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 3 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  meta: { fontSize: 11.5 },
});
