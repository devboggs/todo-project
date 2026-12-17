import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEFAULT_SETTINGS, SMART, inSmart, searchTasks, useStore } from '../store';
import { TaskRow, animateLayout } from '../components/TaskRow';
import { ThemePickerModal } from '../components/ThemePickerModal';
import { ScenicBackground } from '../components/ScenicBackground';
import { cardShadow, findThemeById, getPalette } from '../theme';
import type { Route, SmartKey, TaskList } from '../types';

const SMART_ICONS: Record<SmartKey, { name: keyof typeof Ionicons.glyphMap; color: string }> = {
  myday: { name: 'sunny-outline', color: '#ca5010' },
  important: { name: 'star-outline', color: '#c4314b' },
  planned: { name: 'calendar-outline', color: '#038387' },
  completed: { name: 'checkmark-circle-outline', color: '#107c10' },
  all: { name: 'infinite-outline', color: '#2564cf' },
};

export function HomeScreen({ go }: { go: (r: Route) => void }) {
  const { data, dispatch } = useStore();
  const cfg = { ...DEFAULT_SETTINGS, ...data.settings };
  const pal = getPalette(cfg.darkMode);
  const activeTheme = findThemeById(cfg.appThemeId);
  const uiAccent = cfg.darkMode ? activeTheme.darkAccent : activeTheme.accent;

  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<TaskList | null>(null);
  const [editName, setEditName] = useState('');
  const [editGroup, setEditGroup] = useState('');
  const [editColor, setEditColor] = useState(activeTheme.accent);
  const [editBgImage, setEditBgImage] = useState<string | undefined>(undefined);
  const [themeOpen, setThemeOpen] = useState(false);

  const open = (listId: string) => data.tasks.filter(t => t.listId === listId && !t.done).length;
  const add = () => {
    if (name.trim()) {
      animateLayout();
      dispatch({ type: 'addList', name: name.trim() });
      setName('');
    }
  };
  const groups = [...new Set(data.lists.map(l => l.group).filter(Boolean))];
  const results = query.trim() ? searchTasks(data.tasks, query) : [];

  const visibleSmart = SMART.filter(m => {
    if (m.key === 'important') return cfg.showImportant;
    if (m.key === 'planned') return cfg.showPlanned;
    if (m.key === 'completed') return cfg.showCompleted;
    if (m.key === 'all') return cfg.showAll;
    return true;
  });

  const openEdit = (l: TaskList) => {
    setEditing(l);
    setEditName(l.name);
    setEditGroup(l.group);
    setEditColor(l.color ?? activeTheme.accent);
    setEditBgImage(l.backgroundImage);
  };
  const saveEdit = () => {
    if (!editing) return;
    animateLayout();
    if (editName.trim()) dispatch({ type: 'renameList', id: editing.id, name: editName.trim() });
    dispatch({ type: 'setListGroup', id: editing.id, group: editGroup.trim() });
    dispatch({ type: 'updateList', id: editing.id, patch: { color: editColor, backgroundImage: editBgImage } });
    setEditing(null);
  };

  const ListRow = ({ l }: { l: TaskList }) => (
    <View style={[s.row, { backgroundColor: pal.card }, cardShadow]}>
      <Pressable style={s.rowMain} onPress={() => go({ name: 'list', listId: l.id })}>
        <Ionicons name={l.isChecklist ? 'checkbox-outline' : 'list-outline'} size={20} color={l.color ?? uiAccent} />
        <Text style={[s.txt, { color: pal.text }]}>{l.name}</Text>
        <Text style={[s.n, { color: pal.muted }]}>{open(l.id) || ''}</Text>
      </Pressable>
      <Pressable onPress={() => openEdit(l)} hitSlop={8} accessibilityLabel={`Edit ${l.name}`}>
        <Ionicons name="ellipsis-horizontal" size={18} color={pal.muted} />
      </Pressable>
    </View>
  );

  return (
    <ScenicBackground accentHex={activeTheme.accent} darkMode={cfg.darkMode}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.header}>
          <Text style={s.h1}>TidyDay</Text>
          <Pressable onPress={() => go({ name: 'settings' })} hitSlop={8} accessibilityLabel="Settings">
            <Ionicons name="settings-outline" size={23} color="#fff" />
          </Pressable>
        </View>

        <View style={[s.searchBox, { backgroundColor: cfg.darkMode ? pal.card : 'rgba(255,255,255,0.95)' }, cardShadow]}>
          <Ionicons name="search-outline" size={17} color={pal.muted} />
          <TextInput
            style={[s.searchInput, { color: pal.text }]}
            placeholder="Search tasks"
            placeholderTextColor={pal.muted}
            value={query}
            onChangeText={setQuery}
            clearButtonMode="while-editing"
          />
          {!!query && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={pal.muted} />
            </Pressable>
          )}
        </View>

        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          {query.trim() ? (
            <>
              <Text style={s.sec}>SEARCH RESULTS ({results.length})</Text>
              {results.map(t => (
                <TaskRow
                  key={t.id}
                  task={t}
                  onOpen={() => go({ name: 'task', taskId: t.id, from: { listId: t.listId } })}
                />
              ))}
              {results.length === 0 && <Text style={s.empty}>No matching tasks</Text>}
            </>
          ) : (
            <>
              <Text style={s.sec}>SMART LISTS</Text>
              {visibleSmart.map(m => {
                const ic = SMART_ICONS[m.key];
                const n = m.key === 'completed'
                  ? data.tasks.filter(t => t.done).length
                  : data.tasks.filter(t => !t.done && inSmart(m.key as SmartKey, t)).length;
                return (
                  <Pressable key={m.key} style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={() => go({ name: 'list', smart: m.key })}>
                    <Ionicons name={ic.name} size={20} color={ic.color} />
                    <Text style={[s.txt, { color: pal.text }]}>{m.name}</Text>
                    <Text style={[s.n, { color: pal.muted }]}>{n || ''}</Text>
                  </Pressable>
                );
              })}
              <Text style={s.sec}>MY LISTS</Text>
              {data.lists.filter(l => !l.group).map(l => <ListRow key={l.id} l={l} />)}
              {groups.map(g => (
                <View key={g}>
                  <View style={s.grpRow}>
                    <Ionicons name="folder-outline" size={14} color="rgba(255,255,255,0.85)" />
                    <Text style={s.grp}>{g}</Text>
                  </View>
                  {data.lists.filter(l => l.group === g).map(l => <ListRow key={l.id} l={l} />)}
                </View>
              ))}
              <Text style={s.phase2}>Phase 2: Shared lists, Assigned to me & Flagged email</Text>
            </>
          )}
        </ScrollView>

        {!query.trim() && (
          <View style={s.addBar}>
            <TextInput
              style={[s.input, { backgroundColor: cfg.darkMode ? pal.card : 'rgba(255,255,255,0.93)', color: pal.text }, cardShadow]}
              placeholder="Add a List"
              placeholderTextColor={pal.muted}
              value={name}
              onChangeText={setName}
              onSubmitEditing={add}
            />
            <Pressable style={[s.btn, { backgroundColor: cfg.darkMode ? activeTheme.accent : 'rgba(255,255,255,0.93)' }]} onPress={add}>
              <Ionicons name="add" size={22} color={cfg.darkMode ? '#fff' : activeTheme.accent} />
            </Pressable>
          </View>
        )}

        <Modal visible={!!editing} transparent animationType="slide" onRequestClose={() => setEditing(null)}>
          <Pressable style={s.sheetBg} onPress={() => setEditing(null)}>
            <Pressable style={[s.sheetCard, { backgroundColor: pal.card }]} onPress={e => e.stopPropagation()}>
              <View style={[s.handle, { backgroundColor: pal.border }]} />
              <Text style={[s.modalTitle, { color: pal.text }]}>Edit list</Text>
              <Text style={[s.lbl, { color: pal.muted }]}>Name</Text>
              <TextInput style={[s.modalInput, { borderColor: pal.border, color: pal.text }]} value={editName} onChangeText={setEditName} placeholder="List name" />
              <Text style={[s.lbl, { color: pal.muted }]}>Group (optional, e.g. Home)</Text>
              <TextInput style={[s.modalInput, { borderColor: pal.border, color: pal.text }]} value={editGroup} onChangeText={setEditGroup} placeholder="No group" />
              <Text style={[s.lbl, { color: pal.muted }]}>Theme & background</Text>
              <Pressable style={[s.themeRow, { borderColor: pal.border }]} onPress={() => setThemeOpen(true)}>
                <View style={[s.swatch, { backgroundColor: editColor }]} />
                <Text style={{ color: pal.text, fontSize: 15, flex: 1 }}>
                  {editBgImage ? 'Custom background image' : 'Choose theme or upload photo'}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={pal.muted} />
              </Pressable>
              <View style={s.modalActions}>
                {data.lists.length > 1 && editing && (
                  <Pressable onPress={() => { animateLayout(); dispatch({ type: 'deleteList', id: editing.id }); setEditing(null); }}>
                    <Text style={[s.actionTxt, { color: pal.danger }]}>Delete</Text>
                  </Pressable>
                )}
                <View style={{ flex: 1 }} />
                <Pressable onPress={() => setEditing(null)}><Text style={[s.actionTxt, { color: pal.muted }]}>Cancel</Text></Pressable>
                <Pressable onPress={saveEdit}><Text style={[s.actionTxt, { color: pal.accent, fontWeight: '700' }]}>Save</Text></Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        <ThemePickerModal
          visible={themeOpen}
          listName={editName || editing?.name || 'List'}
          initialColor={editColor}
          initialImage={editBgImage}
          darkMode={cfg.darkMode}
          onClose={() => setThemeOpen(false)}
          onSave={(c, img) => { setEditColor(c); setEditBgImage(img); }}
        />
      </KeyboardAvoidingView>
    </ScenicBackground>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 },
  h1: { fontSize: 28, fontWeight: '700', color: '#fff' },
  searchBox: { marginHorizontal: 12, marginBottom: 8, borderRadius: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 14 },
  pad: { paddingHorizontal: 12, paddingBottom: 16 },
  row: { borderRadius: 10, padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  txt: { fontSize: 15, flex: 1 },
  n: { fontSize: 13 },
  sec: { fontSize: 12, color: 'rgba(255,255,255,0.88)', fontWeight: '600', marginTop: 12, marginBottom: 6, marginLeft: 4, letterSpacing: 0.5 },
  grpRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, marginBottom: 4, marginLeft: 4 },
  grp: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  phase2: { fontSize: 12, textAlign: 'center', marginTop: 16, color: 'rgba(255,255,255,0.75)' },
  empty: { textAlign: 'center', marginTop: 40, color: 'rgba(255,255,255,0.85)' },
  addBar: { padding: 12, flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderRadius: 10, padding: 12, fontSize: 15 },
  btn: { borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center' },
  sheetBg: { flex: 1, backgroundColor: '#0005', justifyContent: 'flex-end' },
  sheetCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 32 },
  handle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  lbl: { fontSize: 12, marginTop: 8, marginBottom: 4 },
  modalInput: { borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 15 },
  themeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 8, padding: 10, marginTop: 4 },
  swatch: { width: 26, height: 26, borderRadius: 13 },
  modalActions: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 18 },
  actionTxt: { fontSize: 15 },
});
