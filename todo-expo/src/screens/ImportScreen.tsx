import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { DEFAULT_SETTINGS, useStore } from '../store';
import { parseImportText } from '../importer';
import { ScenicBackground } from '../components/ScenicBackground';
import { cardShadow, findThemeById, getPalette } from '../theme';
import type { Route } from '../types';

export function ImportScreen({ go }: { go: (r: Route) => void }) {
  const { data, dispatch } = useStore();
  const cfg = { ...DEFAULT_SETTINGS, ...data.settings };
  const pal = getPalette(cfg.darkMode);
  const activeTheme = findThemeById(cfg.appThemeId);
  const uiAccent = cfg.darkMode ? activeTheme.darkAccent : activeTheme.accent;

  const [raw, setRaw] = useState('');
  const [status, setStatus] = useState('');

  const preview = useMemo(() => parseImportText(raw), [raw]);

  const pickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/csv', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const asset = res.assets[0];
        const response = await fetch(asset.uri);
        const text = await response.text();
        setRaw(text);
        setStatus(`Loaded ${asset.name}`);
      }
    } catch {
      setStatus('Could not read file — try pasting its contents below.');
    }
  };

  const runImport = () => {
    if (preview.tasks.length === 0) return;
    dispatch({ type: 'importBundle', bundle: preview });
    setStatus(`Imported ${preview.tasks.length} tasks across ${preview.lists.length} list(s)!`);
    setRaw('');
  };

  return (
    <ScenicBackground accentHex={activeTheme.accent} darkMode={cfg.darkMode}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={s.backBtn} onPress={() => go({ name: 'settings' })}>
          <Ionicons name="chevron-back" size={20} color="#fff" />
          <Text style={s.back}>Settings</Text>
        </Pressable>
        <Text style={s.h1}>Import from Microsoft To Do</Text>

        <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
          <View style={[s.card, { backgroundColor: pal.card }, cardShadow]}>
            <Text style={[s.title, { color: pal.text }]}>Supported formats</Text>
            <Text style={[s.body, { color: pal.muted }]}>
              Import a Microsoft To Do / Graph JSON export, an Outlook CSV export (Title/Subject, List, Due Date, Priority, Status, Notes), or a plain-text / Markdown checklist.
            </Text>
            <Pressable style={[s.pickBtn, { backgroundColor: uiAccent }]} onPress={pickFile}>
              <Ionicons name="folder-open-outline" size={18} color="#fff" />
              <Text style={s.pickTxt}>Choose .json, .csv, or .txt file</Text>
            </Pressable>
          </View>

          <Text style={s.sec}>OR PASTE EXPORT TEXT</Text>
          <TextInput
            style={[s.input, { backgroundColor: pal.card, color: pal.text, borderColor: pal.border }, cardShadow]}
            multiline
            placeholder={'Title,List,Due Date,Important\nRenew passport,Personal,2027-01-15,High'}
            placeholderTextColor={pal.muted}
            value={raw}
            onChangeText={v => { setRaw(v); setStatus(''); }}
          />

          {!!status && <Text style={[s.status, { color: '#fff' }]}>{status}</Text>}

          {preview.tasks.length > 0 && (
            <View style={[s.card, { backgroundColor: pal.card, marginTop: 10 }, cardShadow]}>
              <Text style={[s.title, { color: pal.text }]}>
                Ready to import {preview.tasks.length} task(s) into {preview.lists.length} list(s)
              </Text>
              <Text style={[s.body, { color: pal.muted }]}>Lists: {preview.lists.join(', ')}</Text>
              <Pressable style={[s.pickBtn, { backgroundColor: '#107c10', marginTop: 10 }]} onPress={runImport}>
                <Ionicons name="download-outline" size={18} color="#fff" />
                <Text style={s.pickTxt}>Import {preview.tasks.length} tasks</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScenicBackground>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8 },
  back: { fontSize: 16, fontWeight: '500', color: '#fff' },
  h1: { fontSize: 26, fontWeight: '700', paddingHorizontal: 16, paddingBottom: 10, color: '#fff' },
  pad: { paddingHorizontal: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 14, marginBottom: 10 },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  body: { fontSize: 13.5, lineHeight: 19 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 10, paddingVertical: 12, marginTop: 12 },
  pickTxt: { color: '#fff', fontSize: 15, fontWeight: '600' },
  sec: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.88)', marginTop: 8, marginBottom: 6, marginLeft: 4, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, minHeight: 140, fontSize: 13, textAlignVertical: 'top' },
  status: { fontSize: 14, fontWeight: '600', marginTop: 10, marginLeft: 4 },
});
