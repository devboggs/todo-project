import React, { useState } from 'react';
import { ImageBackground, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEFAULT_SETTINGS, SMART, getMyDaySuggestions, groupPlannedTasks, inSmart, sortTasks, useStore } from '../store';
import { TaskRow, animateLayout } from '../components/TaskRow';
import { ThemePickerModal } from '../components/ThemePickerModal';
import { ScenicBackground } from '../components/ScenicBackground';
import { label, todayISO } from '../dates';
import { DEFAULT_MY_DAY_THEME, cardShadow, findThemeById, getPalette } from '../theme';
import type { Route, SmartKey, SortKey } from '../types';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Default order' },
  { key: 'importance', label: 'Importance' },
  { key: 'due', label: 'Due date' },
  { key: 'created', label: 'Added date' },
  { key: 'alpha', label: 'Alphabetically' },
];

export function ListScreen({ smart, listId, go }: { smart?: SmartKey; listId?: string; go: (r: Route) => void }) {
  const { data, dispatch } = useStore();
  const cfg = { ...DEFAULT_SETTINGS, ...data.settings };
  const pal = getPalette(cfg.darkMode);

  const [text, setText] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [smartSort, setSmartSort] = useState<SortKey>('default');
  const [smartHideDone, setSmartHideDone] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkMoveOpen, setBulkMoveOpen] = useState(false);

  const listObj = listId ? data.lists.find(l => l.id === listId) : undefined;
  const globalTheme = findThemeById(cfg.appThemeId);
  const title = listObj ? listObj.name : SMART.find(m => m.key === smart)?.name ?? '';
  const scenicHex = listObj?.color ?? globalTheme.accent;
  const accent = listObj?.color ?? (cfg.darkMode ? globalTheme.darkAccent : globalTheme.accent);

  const sortBy = listObj?.sortBy ?? smartSort;
  const hideCompleted = smart === 'completed' ? false : (listObj?.hideCompleted ?? smartHideDone);

  const rawTasks = data.tasks.filter(t => (listId ? t.listId === listId : smart ? inSmart(smart, t) : false));
  const open = sortTasks(rawTasks.filter(t => !t.done), sortBy);
  const done = sortTasks(rawTasks.filter(t => t.done), sortBy);
  const suggestions = smart === 'myday' ? getMyDaySuggestions(data.tasks) : [];

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  const exitSelect = () => { setSelectMode(false); setSelectedIds([]); };

  const bulkComplete = () => {
    animateLayout();
    selectedIds.forEach(id => {
      const t = data.tasks.find(x => x.id === id);
      if (t && !t.done) dispatch({ type: 'toggleDone', id });
    });
    exitSelect();
  };
  const bulkDelete = () => {
    animateLayout();
    selectedIds.forEach(id => dispatch({ type: 'deleteTask', id }));
    exitSelect();
  };
  const bulkMove = (targetListId: string) => {
    animateLayout();
    selectedIds.forEach(id => dispatch({ type: 'updateTask', id, patch: { listId: targetListId } }));
    setBulkMoveOpen(false);
    exitSelect();
  };

  const setSort = (k: SortKey) => {
    animateLayout();
    if (listObj) dispatch({ type: 'updateList', id: listObj.id, patch: { sortBy: k } });
    else setSmartSort(k);
  };
  const toggleHideDone = () => {
    animateLayout();
    if (listObj) dispatch({ type: 'updateList', id: listObj.id, patch: { hideCompleted: !hideCompleted } });
    else setSmartHideDone(v => !v);
  };

  const add = () => {
    if (!text.trim()) return;
    animateLayout();
    dispatch({ type: 'addTask', title: text.trim(), listId: listId ?? data.lists[0]?.id ?? 'tasks', smart });
    setText('');
  };
  const openTask = (id: string) => go({ name: 'task', taskId: id, from: { smart, listId } });

  const renderRow = (t: typeof rawTasks[number]) => (
    <TaskRow
      key={t.id}
      task={t}
      accent={accent}
      square={listObj?.isChecklist}
      selectionMode={selectMode}
      selected={selectedIds.includes(t.id)}
      onToggleSelect={() => toggleSelect(t.id)}
      onOpen={() => openTask(t.id)}
    />
  );

  const content = (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.topBar}>
        <Pressable style={s.backBtn} onPress={() => go({ name: 'home' })}>
          <Ionicons name="chevron-back" size={20} color="#fff" />
          <Text style={s.backTxt}>Lists</Text>
        </Pressable>
        {selectMode ? (
          <Pressable style={s.menuBtn} onPress={exitSelect}>
            <Text style={s.backTxt}>Done</Text>
          </Pressable>
        ) : (
          <Pressable style={s.menuBtn} onPress={() => setMenuOpen(true)} hitSlop={8} accessibilityLabel="List options">
            <Ionicons name="ellipsis-horizontal-circle-outline" size={24} color="#fff" />
          </Pressable>
        )}
      </View>
      <Text style={s.h1}>{title}</Text>
      {listObj?.isChecklist && (
        <Text style={s.chkSub}>{done.length} of {rawTasks.length} checked</Text>
      )}

      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        {smart === 'planned' ? (
          groupPlannedTasks(open).map(sec => (
            <View key={sec.title}>
              <Text style={s.sec}>{sec.title.toUpperCase()} · {sec.tasks.length}</Text>
              {sec.tasks.map(renderRow)}
            </View>
          ))
        ) : (
          open.map(renderRow)
        )}
        {!hideCompleted && done.length > 0 && (
          <>
            {smart !== 'completed' && <Text style={s.sec}>COMPLETED · {done.length}</Text>}
            {done.map(renderRow)}
          </>
        )}
        {rawTasks.length === 0 && <Text style={s.empty}>No tasks here yet</Text>}

        {!selectMode && suggestions.length > 0 && (
          <View style={s.sugBox}>
            <Pressable style={s.sugHeader} onPress={() => setShowSuggestions(v => !v)}>
              <Ionicons name={showSuggestions ? 'chevron-down' : 'chevron-forward'} size={14} color="#fffc" />
              <Text style={s.sec}>SUGGESTIONS ({suggestions.length})</Text>
            </Pressable>
            {showSuggestions && suggestions.map(t => (
              <View key={t.id} style={[s.sugRow, { backgroundColor: pal.card }, cardShadow]}>
                <Pressable style={{ flex: 1 }} onPress={() => openTask(t.id)}>
                  <Text style={[s.sugTitle, { color: pal.text }]}>{t.title}</Text>
                  <Text style={[s.sugMeta, { color: pal.danger }]}>{label(t.due)}</Text>
                </Pressable>
                <Pressable
                  style={[s.sugBtn, { backgroundColor: cfg.darkMode ? '#333' : '#eef3fc' }]}
                  onPress={() => { animateLayout(); dispatch({ type: 'updateTask', id: t.id, patch: { myDayDate: todayISO() } }); }}
                  accessibilityLabel={`Add ${t.title} to My Day`}
                >
                  <Ionicons name="add" size={20} color={accent} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {selectMode ? (
        <View style={[s.bulkBar, { backgroundColor: pal.card }]}>
          <Text style={{ color: pal.muted, fontSize: 13, fontWeight: '600' }}>{selectedIds.length} selected</Text>
          <View style={{ flex: 1 }} />
          <Pressable disabled={selectedIds.length === 0} onPress={bulkComplete} style={s.bulkBtn}>
            <Ionicons name="checkmark-done-outline" size={18} color={selectedIds.length ? accent : pal.muted} />
            <Text style={{ color: selectedIds.length ? accent : pal.muted, fontWeight: '600' }}>Complete</Text>
          </Pressable>
          <Pressable disabled={selectedIds.length === 0} onPress={() => setBulkMoveOpen(true)} style={s.bulkBtn}>
            <Ionicons name="folder-outline" size={18} color={selectedIds.length ? pal.text : pal.muted} />
            <Text style={{ color: selectedIds.length ? pal.text : pal.muted, fontWeight: '600' }}>Move</Text>
          </Pressable>
          <Pressable disabled={selectedIds.length === 0} onPress={bulkDelete} style={s.bulkBtn}>
            <Ionicons name="trash-outline" size={18} color={selectedIds.length ? pal.danger : pal.muted} />
            <Text style={{ color: selectedIds.length ? pal.danger : pal.muted, fontWeight: '600' }}>Delete</Text>
          </Pressable>
        </View>
      ) : (
        smart !== 'completed' && (
          <View style={s.addBar}>
            <TextInput
              style={[s.input, { backgroundColor: cfg.darkMode ? pal.card : '#ffffffeb', color: pal.text }, cardShadow]}
              placeholder="Add a task"
              placeholderTextColor={pal.muted}
              value={text}
              onChangeText={setText}
              onSubmitEditing={add}
            />
            <Pressable style={[s.btn, { backgroundColor: cfg.darkMode ? accent : '#ffffffeb' }]} onPress={add}>
              <Ionicons name="arrow-up" size={20} color={cfg.darkMode ? '#fff' : accent} />
            </Pressable>
          </View>
        )
      )}

      <Modal visible={menuOpen} transparent animationType="slide" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={s.sheetBg} onPress={() => setMenuOpen(false)}>
          <Pressable style={[s.sheetCard, { backgroundColor: pal.card }]} onPress={e => e.stopPropagation()}>
            <View style={[s.handle, { backgroundColor: pal.border }]} />
            <Text style={[s.modalTitle, { color: pal.text }]}>List options</Text>
            {rawTasks.length > 0 && (
              <Pressable style={s.optRow} onPress={() => { setMenuOpen(false); setSelectMode(true); setSelectedIds([]); }}>
                <Text style={{ color: pal.text, fontSize: 15 }}>Select tasks (Bulk edit)</Text>
                <Ionicons name="checkmark-circle-outline" size={19} color={accent} />
              </Pressable>
            )}
            <Text style={[s.sheetSec, { color: pal.muted }]}>SORT BY</Text>
            {SORTS.map(opt => (
              <Pressable key={opt.key} style={s.optRow} onPress={() => { setSort(opt.key); setMenuOpen(false); }}>
                <Text style={{ color: pal.text, fontSize: 15 }}>{opt.label}</Text>
                {sortBy === opt.key && <Ionicons name="checkmark" size={18} color={accent} />}
              </Pressable>
            ))}
            {smart !== 'completed' && (
              <Pressable style={s.optRow} onPress={() => { toggleHideDone(); setMenuOpen(false); }}>
                <Text style={{ color: pal.text, fontSize: 15 }}>{hideCompleted ? 'Show completed tasks' : 'Hide completed tasks'}</Text>
                <Ionicons name={hideCompleted ? 'eye-outline' : 'eye-off-outline'} size={18} color={pal.muted} />
              </Pressable>
            )}
            {listObj && (
              <>
                <Pressable style={s.optRow} onPress={() => { setMenuOpen(false); setThemeOpen(true); }}>
                  <Text style={{ color: pal.text, fontSize: 15 }}>Theme & background image</Text>
                  <View style={[s.themeDot, { backgroundColor: accent }]} />
                </Pressable>
                <Pressable style={s.optRow} onPress={() => {
                  animateLayout();
                  dispatch({ type: 'updateList', id: listObj.id, patch: { isChecklist: !listObj.isChecklist } });
                }}>
                  <Text style={{ color: pal.text, fontSize: 15 }}>Checklist mode</Text>
                  <Ionicons name={listObj.isChecklist ? 'checkbox' : 'square-outline'} size={20} color={listObj.isChecklist ? accent : pal.muted} />
                </Pressable>
                {listObj.isChecklist && done.length > 0 && (
                  <Pressable style={s.optRow} onPress={() => {
                    animateLayout();
                    dispatch({ type: 'resetListChecks', id: listObj.id });
                    setMenuOpen(false);
                  }}>
                    <Text style={{ color: accent, fontSize: 15, fontWeight: '600' }}>Reset all checks</Text>
                    <Ionicons name="refresh-outline" size={18} color={accent} />
                  </Pressable>
                )}
                {listObj.isChecklist && rawTasks.length > 0 && (
                  <Pressable style={s.optRow} onPress={() => {
                    dispatch({ type: 'spawnTaskFromList', id: listObj.id });
                    setMenuOpen(false);
                  }}>
                    <Text style={{ color: pal.text, fontSize: 15 }}>Add to My Day as task</Text>
                    <Ionicons name="sunny-outline" size={18} color={accent} />
                  </Pressable>
                )}
              </>
            )}
            <Pressable style={s.closeBtn} onPress={() => setMenuOpen(false)}>
              <Text style={{ color: accent, fontWeight: '700', fontSize: 15 }}>Done</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={bulkMoveOpen} transparent animationType="slide" onRequestClose={() => setBulkMoveOpen(false)}>
        <Pressable style={s.sheetBg} onPress={() => setBulkMoveOpen(false)}>
          <Pressable style={[s.sheetCard, { backgroundColor: pal.card }]} onPress={e => e.stopPropagation()}>
            <View style={[s.handle, { backgroundColor: pal.border }]} />
            <Text style={[s.modalTitle, { color: pal.text }]}>Move {selectedIds.length} task(s) to</Text>
            {data.lists.map(l => (
              <Pressable key={l.id} style={s.optRow} onPress={() => bulkMove(l.id)}>
                <Text style={{ color: pal.text, fontSize: 15 }}>{l.name}</Text>
                <Ionicons name="chevron-forward" size={16} color={pal.muted} />
              </Pressable>
            ))}
            <Pressable style={s.closeBtn} onPress={() => setBulkMoveOpen(false)}>
              <Text style={{ color: accent, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {listObj && (
        <ThemePickerModal
          visible={themeOpen}
          listName={listObj.name}
          initialColor={listObj.color}
          initialImage={listObj.backgroundImage}
          darkMode={cfg.darkMode}
          onClose={() => setThemeOpen(false)}
          onSave={(color, backgroundImage) =>
            dispatch({ type: 'updateList', id: listObj.id, patch: { color, backgroundImage } })
          }
        />
      )}
    </KeyboardAvoidingView>
  );

  if (listObj?.backgroundImage) {
    return (
      <ImageBackground source={{ uri: listObj.backgroundImage }} style={s.flex} resizeMode="cover">
        <View style={s.scrim}>{content}</View>
      </ImageBackground>
    );
  }
  return <ScenicBackground accentHex={scenicHex} darkMode={cfg.darkMode}>{content}</ScenicBackground>;
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.28)' },
  themeDot: { width: 20, height: 20, borderRadius: 10 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, paddingTop: 4 },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 4 },
  backTxt: { color: '#fff', fontSize: 16, fontWeight: '500' },
  menuBtn: { padding: 6 },
  h1: { fontSize: 30, fontWeight: '700', paddingHorizontal: 16, paddingBottom: 10, color: '#fff' },
  chkSub: { fontSize: 12.5, color: '#ffffffcc', paddingHorizontal: 16, marginTop: -6, marginBottom: 8 },
  pad: { paddingHorizontal: 12, paddingBottom: 16 },
  sec: { fontSize: 12, color: '#ffffffcc', fontWeight: '600', marginTop: 12, marginBottom: 6, marginLeft: 4, letterSpacing: 0.5 },
  empty: { textAlign: 'center', color: '#ffffffbb', marginTop: 48, fontSize: 15 },
  sugBox: { marginTop: 10 },
  sugHeader: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sugRow: { borderRadius: 10, padding: 10, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 10 },
  sugTitle: { fontSize: 14 },
  sugMeta: { fontSize: 11.5, marginTop: 2 },
  sugBtn: { borderRadius: 8, padding: 6 },
  addBar: { padding: 12, flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderRadius: 10, padding: 12, fontSize: 15 },
  btn: { borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center' },
  bulkBar: { padding: 12, flexDirection: 'row', alignItems: 'center', gap: 14, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  bulkBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sheetBg: { flex: 1, backgroundColor: '#0005', justifyContent: 'flex-end' },
  sheetCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 32 },
  handle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  sheetSec: { fontSize: 12, marginTop: 12, marginBottom: 6, letterSpacing: 0.5 },
  optRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11 },
  closeBtn: { alignSelf: 'flex-end', marginTop: 16 },
});
