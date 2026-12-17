import React, { useState } from 'react';
import { Alert, ImageBackground, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { DEFAULT_SETTINGS, SMART, isAttachmentWithinLimit, useStore } from '../store';
import { Check, Star, animateLayout } from '../components/TaskRow';
import { DateTimePickerField } from '../components/DateTimePickerField';
import { ScenicBackground } from '../components/ScenicBackground';
import { CATEGORIES, LIST_COLORS, cardShadow, findThemeById, getPalette } from '../theme';
import type { Repeat, Route, SmartKey, Task } from '../types';

const REPEATS: Repeat[] = ['', 'Daily', 'Weekly', 'Monthly', 'Yearly'];

export function TaskDetailScreen({ taskId, from, go }: { taskId: string; from: { smart?: SmartKey; listId?: string }; go: (r: Route) => void }) {
  const { data, dispatch } = useStore();
  const cfg = { ...DEFAULT_SETTINGS, ...data.settings };
  const pal = getPalette(cfg.darkMode);

  const [step, setStep] = useState('');
  const [moveOpen, setMoveOpen] = useState(false);
  const [attachErr, setAttachErr] = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#0e7490');

  const t = data.tasks.find(x => x.id === taskId);
  const back = () => go({ name: 'list', ...from });
  if (!t) { return <Pressable onPress={back}><Text style={[s.back, { color: pal.accent }]}>‹ Back</Text></Pressable>; }

  const patch = (p: Partial<Task>) => dispatch({ type: 'updateTask', id: t.id, patch: p });
  const listObj = data.lists.find(l => l.id === t.listId);
  const globalTheme = findThemeById(cfg.appThemeId);
  const activeHex = listObj?.color ?? globalTheme.accent;
  const uiAccent = cfg.darkMode ? globalTheme.darkAccent : activeHex;
  const backName = from.listId ? listObj?.name : SMART.find(m => m.key === from.smart)?.name;
  const listName = listObj?.name ?? 'Tasks';
  const myDay = t.myDayDate === new Date().toISOString().slice(0, 10);
  const doneSteps = t.steps.filter(x => x.done).length;

  const attachFile = async () => {
    setAttachErr('');
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (!res.canceled && res.assets?.[0]) {
        const a = res.assets[0];
        if (!isAttachmentWithinLimit(a.size, cfg.maxAttachmentMB)) {
          const limitLabel = cfg.maxAttachmentMB >= 1024 ? '1 GB' : `${cfg.maxAttachmentMB} MB`;
          const msg = `"${a.name}" exceeds the ${limitLabel} attachment limit (adjustable in Settings).`;
          setAttachErr(msg);
          if (Platform.OS !== 'web') Alert.alert('File too large', msg);
          return;
        }
        animateLayout();
        dispatch({
          type: 'addAttachment',
          id: t.id,
          attachment: {
            id: Date.now().toString(36),
            name: a.name,
            uri: a.uri,
            size: a.size,
            mimeType: a.mimeType,
          },
        });
      }
    } catch {
      // Cancelled or unsupported
    }
  };

  const body = (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.nav}>
        <Pressable style={s.backBtn} onPress={back}>
          <Ionicons name="chevron-back" size={20} color="#fff" />
          <Text style={s.back}>{backName ?? 'Back'}</Text>
        </Pressable>
        <Star on={t.important} accent="#facc15" onPress={() => patch({ important: !t.important })} />
      </View>

      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <View style={[s.fld, { backgroundColor: pal.card }, cardShadow]}>
          <Check done={t.done} accent={uiAccent} onPress={() => dispatch({ type: 'toggleDone', id: t.id })} />
          <TextInput style={[s.titleIn, { color: pal.text }]} value={t.title} onChangeText={v => patch({ title: v })} />
        </View>

        {t.steps.length > 0 && (
          <Text style={s.sec}>STEPS · {doneSteps} of {t.steps.length}</Text>
        )}

        {t.steps.map(x => (
          <View key={x.id} style={[s.fld, { backgroundColor: pal.card }, cardShadow]}>
            <Check done={x.done} accent={uiAccent} onPress={() => dispatch({ type: 'toggleStep', id: t.id, stepId: x.id })} />
            <TextInput
              style={[s.stepIn, { color: pal.text }, x.done && { textDecorationLine: 'line-through', color: '#999' }]}
              value={x.text}
              onChangeText={v => dispatch({ type: 'updateStep', id: t.id, stepId: x.id, text: v })}
            />
            <Pressable onPress={() => { animateLayout(); dispatch({ type: 'promoteStep', id: t.id, stepId: x.id }); }} hitSlop={8} accessibilityLabel="Promote step to task">
              <Ionicons name="arrow-up-circle-outline" size={18} color={uiAccent} />
            </Pressable>
            <Pressable onPress={() => { animateLayout(); dispatch({ type: 'deleteStep', id: t.id, stepId: x.id }); }} hitSlop={8} accessibilityLabel="Delete step">
              <Ionicons name="close" size={18} color={pal.muted} />
            </Pressable>
          </View>
        ))}

        <View style={[s.fld, { backgroundColor: pal.card }, cardShadow]}>
          <Ionicons name="add" size={18} color={uiAccent} />
          <TextInput
            style={[s.stepIn, { color: pal.text }]}
            placeholder="Next step"
            placeholderTextColor={pal.muted}
            value={step}
            onChangeText={setStep}
            onSubmitEditing={() => {
              if (step.trim()) {
                animateLayout();
                dispatch({ type: 'addStep', id: t.id, text: step.trim() });
                setStep('');
              }
            }}
          />
        </View>

        <Pressable style={[s.fld, { backgroundColor: pal.card }, cardShadow]} onPress={() => patch({ myDayDate: myDay ? '' : new Date().toISOString().slice(0, 10) })}>
          <Ionicons name="sunny-outline" size={18} color={myDay ? uiAccent : pal.muted} />
          <Text style={[s.fldTxt, { color: myDay ? uiAccent : pal.text }]} numberOfLines={1} ellipsizeMode="tail">
            {myDay ? 'Added to My Day' : 'Add to My Day'}
          </Text>
        </Pressable>

        <DateTimePickerField
          mode="time"
          value={t.reminder}
          display={t.reminder ? `Remind me at ${t.reminder}` : 'Remind me'}
          onChange={v => patch({ reminder: v })}
        />

        <DateTimePickerField
          mode="date"
          value={t.due}
          display={t.due ? `Due ${t.due}` : 'Add due date'}
          onChange={v => patch({ due: v })}
        />

        <Pressable
          style={[s.fld, { backgroundColor: pal.card }, cardShadow]}
          onPress={() => patch({ repeat: REPEATS[(REPEATS.indexOf(t.repeat) + 1) % REPEATS.length] })}
        >
          <Ionicons name="repeat-outline" size={18} color={t.repeat ? uiAccent : pal.muted} />
          <Text style={[s.fldTxt, { color: t.repeat ? uiAccent : pal.text }]} numberOfLines={1} ellipsizeMode="tail">
            {t.repeat ? `Repeats ${t.repeat.toLowerCase()}` : 'Repeat'}
          </Text>
        </Pressable>

        <Pressable style={[s.fld, { backgroundColor: pal.card }, cardShadow]} onPress={() => setMoveOpen(true)}>
          <Ionicons name="folder-outline" size={18} color={pal.muted} />
          <Text style={[s.fldTxt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">List: {listName}</Text>
        </Pressable>

        <View style={[s.catCard, { backgroundColor: pal.card }, cardShadow]}>
          <View style={s.catHeader}>
            <Ionicons name="pricetag-outline" size={17} color={pal.muted} />
            <Text style={[s.fldTxt, { color: pal.text }]} numberOfLines={1}>Categories</Text>
          </View>
          <View style={s.catRow}>
            {[...CATEGORIES, ...(data.customCategories ?? [])].map(c => {
              const active = (t.categories ?? []).includes(c.name);
              return (
                <Pressable
                  key={c.name}
                  onPress={() => {
                    const cur = t.categories ?? [];
                    const next = active ? cur.filter(x => x !== c.name) : [...cur, c.name];
                    patch({ categories: next });
                  }}
                  style={[
                    s.catPill,
                    { borderColor: c.color, backgroundColor: active ? c.color : 'transparent' },
                  ]}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: active ? '#fff' : c.color }}>{c.name}</Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setAddingCat(v => !v)}
              style={[s.catPill, { borderColor: pal.border, borderStyle: 'dashed' }]}
            >
              <Text style={{ fontSize: 12.5, fontWeight: '600', color: uiAccent }}>＋ Custom</Text>
            </Pressable>
          </View>
          {addingCat && (
            <View style={s.customCatBox}>
              <TextInput
                style={[s.customCatIn, { borderColor: pal.border, color: pal.text }]}
                placeholder="Category name"
                placeholderTextColor={pal.muted}
                value={newCatName}
                onChangeText={setNewCatName}
              />
              <View style={s.customCatRow}>
                {LIST_COLORS.slice(0, 6).map(c => (
                  <Pressable
                    key={c.hex}
                    onPress={() => setNewCatColor(c.hex)}
                    style={[s.catDot, { backgroundColor: c.hex }, newCatColor === c.hex && s.catDotOn]}
                  />
                ))}
                <View style={{ flex: 1 }} />
                <Pressable
                  style={[s.catAddBtn, { backgroundColor: uiAccent }]}
                  onPress={() => {
                    const clean = newCatName.trim();
                    if (!clean) return;
                    dispatch({ type: 'addCustomCategory', category: { name: clean, color: newCatColor } });
                    const cur = t.categories ?? [];
                    if (!cur.includes(clean)) patch({ categories: [...cur, clean] });
                    setNewCatName('');
                    setAddingCat(false);
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '700' }}>Add</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {(t.attachments ?? []).map(a => (
          <View key={a.id} style={[s.fld, { backgroundColor: pal.card }, cardShadow]}>
            <Ionicons name="document-attach-outline" size={18} color={uiAccent} />
            <Text style={[s.fldTxt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">{a.name}</Text>
            <Pressable onPress={() => { animateLayout(); dispatch({ type: 'removeAttachment', id: t.id, attachmentId: a.id }); }} hitSlop={8}>
              <Ionicons name="close" size={18} color={pal.muted} />
            </Pressable>
          </View>
        ))}

        <Pressable style={[s.fld, { backgroundColor: pal.card }, cardShadow]} onPress={attachFile}>
          <Ionicons name="attach-outline" size={18} color={pal.muted} />
          <Text style={[s.fldTxt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">Add file (max {cfg.maxAttachmentMB >= 1024 ? '1 GB' : `${cfg.maxAttachmentMB} MB`})</Text>
        </Pressable>
        {!!attachErr && <Text style={s.errTxt}>{attachErr}</Text>}

        <View style={[s.fld, { backgroundColor: pal.card, alignItems: 'flex-start' }, cardShadow]}>
          <Ionicons name="document-text-outline" size={18} color={pal.muted} style={{ marginTop: 2 }} />
          <TextInput
            style={[s.stepIn, { color: pal.text, minHeight: 54 }]}
            multiline
            placeholder="Add note"
            placeholderTextColor={pal.muted}
            value={t.note}
            onChangeText={v => patch({ note: v })}
          />
        </View>

        <Pressable style={[s.fld, { backgroundColor: pal.card }, cardShadow]} onPress={() => { dispatch({ type: 'duplicateTask', id: t.id }); back(); }}>
          <Ionicons name="copy-outline" size={18} color={uiAccent} />
          <Text style={[s.fldTxt, { color: uiAccent }]} numberOfLines={1} ellipsizeMode="tail">Duplicate task</Text>
        </Pressable>

        <Pressable style={[s.fld, { backgroundColor: pal.card }, cardShadow]} onPress={() => { dispatch({ type: 'deleteTask', id: t.id }); back(); }}>
          <Ionicons name="trash-outline" size={18} color={pal.danger} />
          <Text style={[s.fldTxt, { color: pal.danger }]} numberOfLines={1} ellipsizeMode="tail">Delete task</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={moveOpen} transparent animationType="slide" onRequestClose={() => setMoveOpen(false)}>
        <Pressable style={s.sheetBg} onPress={() => setMoveOpen(false)}>
          <Pressable style={[s.sheetCard, { backgroundColor: pal.card }]} onPress={e => e.stopPropagation()}>
            <View style={[s.handle, { backgroundColor: pal.border }]} />
            <Text style={[s.modalTitle, { color: pal.text }]}>Move task to list</Text>
            {data.lists.map(l => (
              <Pressable key={l.id} style={s.optRow} onPress={() => { patch({ listId: l.id }); setMoveOpen(false); }}>
                <Text style={{ color: pal.text, fontSize: 15 }}>{l.name}</Text>
                {t.listId === l.id && <Ionicons name="checkmark" size={18} color={uiAccent} />}
              </Pressable>
            ))}
            <Pressable style={s.closeBtn} onPress={() => setMoveOpen(false)}>
              <Text style={{ color: uiAccent, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );

  if (listObj?.backgroundImage) {
    return (
      <ImageBackground source={{ uri: listObj.backgroundImage }} style={s.flex} resizeMode="cover">
        <View style={s.scrim}>{body}</View>
      </ImageBackground>
    );
  }
  return <ScenicBackground accentHex={activeHex} darkMode={cfg.darkMode}>{body}</ScenicBackground>;
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.28)' },
  nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 16, paddingLeft: 10 },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4 },
  back: { fontSize: 16, fontWeight: '500', color: '#fff' },
  pad: { paddingHorizontal: 12, paddingBottom: 40 },
  fld: { borderRadius: 10, padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 10 },
  fldTxt: { fontSize: 14, flex: 1, textAlign: 'left' },
  errTxt: { fontSize: 12.5, marginBottom: 6, marginLeft: 4, color: '#fecdd3' },
  sec: { fontSize: 11.5, fontWeight: '600', color: 'rgba(255,255,255,0.88)', marginTop: 6, marginBottom: 4, marginLeft: 4, letterSpacing: 0.5 },
  titleIn: { flex: 1, fontSize: 17, fontWeight: '700' },
  stepIn: { flex: 1, fontSize: 14 },
  catCard: { borderRadius: 10, padding: 12, marginBottom: 6 },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catPill: { borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 11, paddingVertical: 5 },
  customCatBox: { marginTop: 10, gap: 8 },
  customCatIn: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, fontSize: 13.5 },
  customCatRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catDot: { width: 22, height: 22, borderRadius: 11 },
  catDotOn: { borderWidth: 2.5, borderColor: '#fff' },
  catAddBtn: { borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  sheetBg: { flex: 1, backgroundColor: '#0005', justifyContent: 'flex-end' },
  sheetCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 32 },
  handle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  optRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11 },
  closeBtn: { alignSelf: 'flex-end', marginTop: 12 },
});
