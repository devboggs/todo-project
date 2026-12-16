import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { toISO, todayISO } from '../dates';
import { cardShadow, getPalette } from '../theme';
import { DEFAULT_SETTINGS, useStore } from '../store';

interface Props {
  mode: 'date' | 'time';
  value: string;
  display: string;
  onChange: (next: string) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

function toDateObj(mode: 'date' | 'time', value: string): Date {
  if (mode === 'date') {
    const [y, m, d] = (value || todayISO()).split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const [hh, mm] = (value || '09:00').split(':').map(Number);
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d;
}

function fromDateObj(mode: 'date' | 'time', d: Date): string {
  return mode === 'date' ? toISO(d) : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function DateTimePickerField({ mode, value, display, onChange }: Props) {
  const { data } = useStore();
  const dark = (data.settings ?? DEFAULT_SETTINGS).darkMode;
  const pal = getPalette(dark);
  const [open, setOpen] = useState(false);
  const iconName = mode === 'date' ? 'calendar-outline' : 'notifications-outline';
  const iconColor = value ? pal.accent : pal.muted;

  if (Platform.OS === 'web') {
    return (
      <View style={[s.fld, { backgroundColor: pal.card }, cardShadow]}>
        <Ionicons name={iconName} size={18} color={iconColor} />
        <Text style={[s.txt, { color: value ? pal.accent : pal.text, flex: 1 }]}>{display}</Text>
        {React.createElement('input', {
          type: mode,
          value: value || (mode === 'date' ? todayISO() : '09:00'),
          onChange: (e: { target: { value: string } }) => onChange(e.target.value),
          style: {
            border: `1px solid ${pal.border}`,
            borderRadius: 6,
            padding: '4px 6px',
            fontSize: 13,
            color: pal.text,
            backgroundColor: pal.bg,
          },
        })}
        {!!value && (
          <Pressable onPress={() => onChange('')} hitSlop={8}>
            <Ionicons name="close" size={18} color={pal.muted} />
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={s.wrap}>
      <View style={[s.fld, { backgroundColor: pal.card }, cardShadow]}>
        <Ionicons name={iconName} size={18} color={iconColor} />
        <Pressable style={{ flex: 1 }} onPress={() => setOpen(v => !v)}>
          <Text style={[s.txt, { color: value ? pal.accent : pal.text }]}>{display}</Text>
        </Pressable>
        {!!value && (
          <Pressable onPress={() => { setOpen(false); onChange(''); }} hitSlop={8}>
            <Ionicons name="close" size={18} color={pal.muted} />
          </Pressable>
        )}
      </View>
      {open && (
        <View style={[s.pickerBox, { backgroundColor: pal.card }, cardShadow]}>
          <DateTimePicker
            value={toDateObj(mode, value)}
            mode={mode}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_ev, selected) => {
              if (Platform.OS !== 'ios') setOpen(false);
              if (selected) onChange(fromDateObj(mode, selected));
            }}
          />
          {Platform.OS === 'ios' && (
            <Pressable style={s.doneBtn} onPress={() => {
              if (!value) onChange(fromDateObj(mode, toDateObj(mode, '')));
              setOpen(false);
            }}>
              <Text style={[s.doneTxt, { color: pal.accent }]}>Done</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 6 },
  fld: { borderRadius: 10, padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 10 },
  txt: { fontSize: 14 },
  pickerBox: { borderRadius: 10, padding: 8, marginTop: -2 },
  doneBtn: { alignSelf: 'flex-end', paddingHorizontal: 14, paddingVertical: 6 },
  doneTxt: { fontWeight: '600', fontSize: 15 },
});
