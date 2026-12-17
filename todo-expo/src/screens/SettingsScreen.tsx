import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { DEFAULT_SETTINGS, useStore } from '../store';
import { exportToCSV, exportToJSON } from '../exporter';
import { SwipeSlider } from '../components/SwipeSlider';
import { ScenicBackground } from '../components/ScenicBackground';
import { WEBSITE_THEMES, cardShadow, findThemeById, getPalette } from '../theme';
import type { AppSettings, BadgeMode, Route } from '../types';

const BADGE_MODES: { key: BadgeMode; label: string }[] = [
  { key: 'myday', label: 'Added to My Day' },
  { key: 'dueToday', label: 'Due today & overdue' },
  { key: 'off', label: 'Off' },
];

export function SettingsScreen({ go }: { go: (r: Route) => void }) {
  const { data, dispatch } = useStore();
  const cfg = { ...DEFAULT_SETTINGS, ...data.settings };
  const pal = getPalette(cfg.darkMode);
  const activeTheme = findThemeById(cfg.appThemeId);
  const uiAccent = cfg.darkMode ? activeTheme.darkAccent : activeTheme.accent;
  const [exportMsg, setExportMsg] = useState('');
  const set = (patch: Partial<AppSettings>) => dispatch({ type: 'updateSettings', patch });

  const runExport = async (kind: 'json' | 'csv') => {
    const content = kind === 'json' ? exportToJSON(data) : exportToCSV(data);
    const filename = `tidyday-backup-${new Date().toISOString().slice(0, 10)}.${kind}`;
    const mimeType = kind === 'json' ? 'application/json' : 'text/csv';

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setExportMsg(`Downloaded ${filename}`);
      return;
    }

    try {
      const file = new File(Paths.cache, filename);
      file.write(content);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: `Export ${kind.toUpperCase()}` });
        setExportMsg(`Shared ${filename}`);
      } else {
        Alert.alert('Export saved', `Saved to ${file.uri}`);
      }
    } catch {
      setExportMsg('Could not export file on this device.');
    }
  };

  const confirmReset = () => {
    const run = () => {
      dispatch({ type: 'resetToSeed' });
      setExportMsg('Reset to sample lists & tasks');
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm('Replace all lists and tasks with sample data?')) run();
      return;
    }
    Alert.alert('Reset to sample data', 'Replace all lists and tasks with sample data?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: run },
    ]);
  };

  const Toggle = ({ icon, color, label, value, onValueChange }: {
    icon: keyof typeof Ionicons.glyphMap; color: string; label: string; value: boolean; onValueChange: (v: boolean) => void;
  }) => (
    <View style={[s.row, { backgroundColor: pal.card }, cardShadow]}>
      <View style={s.rowLeft}>
        <Ionicons name={icon} size={18} color={color} />
        <Text style={[s.txt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: pal.accent }} />
    </View>
  );

  return (
    <ScenicBackground accentHex={activeTheme.accent} darkMode={cfg.darkMode}>
      <View style={s.flex}>
        <Pressable style={s.backBtn} onPress={() => go({ name: 'home' })}>
          <Ionicons name="chevron-back" size={20} color="#fff" />
          <Text style={s.back}>Lists</Text>
        </Pressable>
        <Text style={s.h1}>Settings</Text>
        <ScrollView contentContainerStyle={s.pad}>
          <Text style={s.sec}>APP THEME</Text>
          {WEBSITE_THEMES.map(th => {
            const active = cfg.appThemeId === th.id;
            const dotAccent = cfg.darkMode ? th.darkAccent : th.accent;
            return (
              <Pressable key={th.id} style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={() => set({ appThemeId: th.id })}>
                <View style={s.rowLeft}>
                  <View style={[s.themeDot, { backgroundColor: cfg.darkMode ? th.darkStops[0] : th.stops[0] }]}>
                    <View style={[s.themeInnerDot, { backgroundColor: dotAccent }]} />
                  </View>
                  <Text style={[s.txt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">{th.name}</Text>
                </View>
                {active && <Ionicons name="checkmark" size={18} color={dotAccent} />}
              </Pressable>
            );
          })}

          <Text style={s.sec}>GENERAL</Text>
          <Toggle icon="moon-outline" color={uiAccent} label="Dark mode" value={cfg.darkMode} onValueChange={v => set({ darkMode: v })} />
          <Toggle icon="volume-high-outline" color={uiAccent} label="Play completion sound" value={cfg.soundOnComplete} onValueChange={v => set({ soundOnComplete: v })} />

          <Text style={s.sec}>APP BADGE COUNT</Text>
          {BADGE_MODES.map(b => (
            <Pressable key={b.key} style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={() => set({ badgeMode: b.key })}>
              <View style={s.rowLeft}>
                <Text style={[s.txt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">{b.label}</Text>
              </View>
              {cfg.badgeMode === b.key && <Ionicons name="checkmark" size={18} color={uiAccent} />}
            </Pressable>
          ))}

          <Text style={s.sec}>ATTACHMENTS</Text>
          <View style={[s.sliderCard, { backgroundColor: pal.card }, cardShadow]}>
            <View style={s.sliderTop}>
              <Text style={[s.txt, { color: pal.text, flex: 1 }]} numberOfLines={1}>Max attachment size</Text>
              <Text style={[s.valTxt, { color: uiAccent }]}>
                {cfg.maxAttachmentMB >= 1024 ? '1.0 GB' : `${cfg.maxAttachmentMB} MB`}
              </Text>
            </View>
            <SwipeSlider
              mode="range"
              value={cfg.maxAttachmentMB}
              min={10}
              max={1024}
              step={10}
              accent={uiAccent}
              trackColor={pal.border}
              thumbColor={pal.card}
              onChange={v => set({ maxAttachmentMB: v })}
            />
            <View style={s.sliderBounds}>
              <Text style={[s.boundTxt, { color: pal.muted }]}>10 MB</Text>
              <Text style={[s.boundTxt, { color: pal.muted }]}>100 MB default</Text>
              <Text style={[s.boundTxt, { color: pal.muted }]}>1 GB</Text>
            </View>
          </View>

          <Text style={s.sec}>DATA & MIGRATION</Text>
          <Pressable style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={() => go({ name: 'import' })}>
            <View style={s.rowLeft}>
              <Ionicons name="download-outline" size={18} color={uiAccent} />
              <Text style={[s.txt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">Import from Microsoft To Do / CSV</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={pal.muted} />
          </Pressable>
          <Pressable style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={() => void runExport('json')}>
            <View style={s.rowLeft}>
              <Ionicons name="cloud-download-outline" size={18} color={uiAccent} />
              <Text style={[s.txt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">Export Full Backup (JSON)</Text>
            </View>
            <Ionicons name="share-outline" size={18} color={pal.muted} />
          </Pressable>
          <Pressable style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={() => void runExport('csv')}>
            <View style={s.rowLeft}>
              <Ionicons name="document-text-outline" size={18} color={uiAccent} />
              <Text style={[s.txt, { color: pal.text }]} numberOfLines={1} ellipsizeMode="tail">Export Tasks Spreadsheet (CSV)</Text>
            </View>
            <Ionicons name="share-outline" size={18} color={pal.muted} />
          </Pressable>
          <Pressable style={[s.row, { backgroundColor: pal.card }, cardShadow]} onPress={confirmReset}>
            <View style={s.rowLeft}>
              <Ionicons name="refresh-outline" size={18} color={pal.danger} />
              <Text style={[s.txt, { color: pal.danger }]} numberOfLines={1} ellipsizeMode="tail">Reset to sample data</Text>
            </View>
          </Pressable>
          {!!exportMsg && <Text style={[s.exportMsg, { color: '#fff' }]} numberOfLines={1}>{exportMsg}</Text>}

          <Text style={s.sec}>SMART LISTS</Text>
          <Toggle icon="star-outline" color="#c4314b" label="Important" value={cfg.showImportant} onValueChange={v => set({ showImportant: v })} />
          <Toggle icon="calendar-outline" color="#038387" label="Planned" value={cfg.showPlanned} onValueChange={v => set({ showPlanned: v })} />
          <Toggle icon="checkmark-circle-outline" color="#107c10" label="Completed" value={cfg.showCompleted} onValueChange={v => set({ showCompleted: v })} />
          <Toggle icon="infinite-outline" color={uiAccent} label="All tasks" value={cfg.showAll} onValueChange={v => set({ showAll: v })} />
        </ScrollView>
      </View>
    </ScenicBackground>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8 },
  back: { fontSize: 16, fontWeight: '500', color: '#fff' },
  h1: { fontSize: 28, fontWeight: '700', paddingHorizontal: 16, paddingBottom: 8, color: '#fff' },
  pad: { paddingHorizontal: 12, paddingBottom: 32 },
  sec: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.88)', marginTop: 14, marginBottom: 6, marginLeft: 4, letterSpacing: 0.5 },
  row: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLeft: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 12 },
  txt: { fontSize: 15, flexShrink: 1, textAlign: 'left' },
  themeDot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  themeInnerDot: { width: 9, height: 9, borderRadius: 4.5 },
  sliderCard: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 6 },
  sliderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  valTxt: { fontSize: 14, fontWeight: '700' },
  sliderBounds: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  boundTxt: { fontSize: 11 },
  exportMsg: { fontSize: 12.5, marginLeft: 4, marginBottom: 6 },
});
