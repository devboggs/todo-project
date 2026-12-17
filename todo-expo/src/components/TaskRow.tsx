import React, { useMemo, useRef } from 'react';
import { Animated, LayoutAnimation, PanResponder, Platform, Pressable, StyleSheet, Text, UIManager, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Task } from '../types';
import { label, todayISO } from '../dates';
import { cardShadow, getCategoryColor, getPalette } from '../theme';
import { DEFAULT_SETTINGS, useStore } from '../store';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function animateLayout() {
  if (Platform.OS !== 'web') {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }
}

export function Check({ done, accent, square, onPress }: { done: boolean; accent?: string; square?: boolean; onPress: () => void }) {
  const { data } = useStore();
  const pal = getPalette((data.settings ?? DEFAULT_SETTINGS).darkMode);
  const color = accent ?? pal.accent;
  return (
    <Pressable
      onPress={() => { animateLayout(); onPress(); }}
      hitSlop={8}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      style={[s.chk, square && s.chkSquare, { borderColor: color }, done && { backgroundColor: color }]}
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

const SWIPE_THRESHOLD = 56;

export function TaskRow({
  task, accent, square, selectionMode, selected, onToggleSelect, onOpen,
}: {
  task: Task;
  accent?: string;
  square?: boolean;
  selectionMode?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
  onOpen: () => void;
}) {
  const { data, dispatch } = useStore();
  const pal = getPalette((data.settings ?? DEFAULT_SETTINGS).darkMode);
  const listName = data.lists.find(l => l.id === task.listId)?.name ?? '';
  const overdue = !!task.due && task.due < todayISO() && !task.done;
  const doneSteps = task.steps.filter(x => x.done).length;
  const attCount = task.attachments?.length ?? 0;

  const dragX = useRef(new Animated.Value(0)).current;

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) =>
          !selectionMode && Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderMove: (_e, g) => {
          dragX.setValue(Math.max(-96, Math.min(96, g.dx)));
        },
        onPanResponderRelease: (_e, g) => {
          if (g.dx >= SWIPE_THRESHOLD && !task.done) {
            animateLayout();
            dispatch({ type: 'toggleDone', id: task.id });
          } else if (g.dx <= -SWIPE_THRESHOLD && task.done) {
            animateLayout();
            dispatch({ type: 'toggleDone', id: task.id });
          }
          Animated.spring(dragX, { toValue: 0, useNativeDriver: false }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragX, { toValue: 0, useNativeDriver: false }).start();
        },
      }),
    [selectionMode, task.id, task.done, dispatch]
  );

  const bgColor = dragX.interpolate({
    inputRange: [-80, 0, 80],
    outputRange: ['#c4314b', pal.card, '#107c10'],
  });
  const leftOpacity = dragX.interpolate({ inputRange: [0, 18, 56], outputRange: [0, 0.7, 1], extrapolate: 'clamp' });
  const rightOpacity = dragX.interpolate({ inputRange: [-56, -18, 0], outputRange: [1, 0.7, 0], extrapolate: 'clamp' });

  return (
    <Animated.View style={[s.swipeWrap, { backgroundColor: bgColor }]}>
      <View style={s.railRow} pointerEvents="none">
        <Animated.View style={[s.railIcon, { opacity: leftOpacity }]}>
          <Ionicons name="checkmark" size={20} color="#fff" />
        </Animated.View>
        <Animated.View style={[s.railIcon, { opacity: rightOpacity }]}>
          <Ionicons name="arrow-undo" size={18} color="#fff" />
        </Animated.View>
      </View>

      <Animated.View
        {...pan.panHandlers}
        style={[s.row, { backgroundColor: pal.card, transform: [{ translateX: dragX }] }, cardShadow]}
      >
        {selectionMode ? (
          <Check done={!!selected} accent={accent} square onPress={() => onToggleSelect?.()} />
        ) : (
          <Check done={task.done} accent={accent} square={square} onPress={() => dispatch({ type: 'toggleDone', id: task.id })} />
        )}
        <Pressable style={{ flex: 1 }} onPress={selectionMode ? onToggleSelect : onOpen}>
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
            {(task.categories ?? []).map(cat => {
              const customColor = (data.customCategories ?? []).find(c => c.name.toLowerCase() === cat.toLowerCase())?.color;
              return (
                <View key={cat} style={[s.catChip, { backgroundColor: customColor ?? getCategoryColor(cat) }]}>
                  <Text style={s.catTxt}>{cat}</Text>
                </View>
              );
            })}
          </View>
        </Pressable>
        {!selectionMode && (
          <Star on={task.important} accent={accent} onPress={() => dispatch({ type: 'updateTask', id: task.id, patch: { important: !task.important } })} />
        )}
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  swipeWrap: { borderRadius: 10, marginBottom: 6, overflow: 'hidden', position: 'relative' },
  railRow: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  railIcon: { alignItems: 'center', justifyContent: 'center' },
  row: { borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  chk: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chkSquare: { borderRadius: 5 },
  title: { fontSize: 15 },
  doneText: { textDecorationLine: 'line-through', color: '#999' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 3 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  meta: { fontSize: 11.5 },
  catChip: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1.5 },
  catTxt: { color: '#fff', fontSize: 10, fontWeight: '600' },
});
