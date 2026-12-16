import React, { useEffect, useState } from 'react';
import { ImageBackground, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { CURATED_THEMES, LIST_COLORS, findScenicTheme, getPalette } from '../theme';
import { ScenicBackground } from './ScenicBackground';

interface Props {
  visible: boolean;
  listName: string;
  initialColor?: string;
  initialImage?: string;
  darkMode: boolean;
  onClose: () => void;
  onSave: (color: string, backgroundImage?: string) => void;
}

export function ThemePickerModal({
  visible, listName, initialColor = '#0E7490', initialImage, darkMode, onClose, onSave,
}: Props) {
  const pal = getPalette(darkMode);
  const [color, setColor] = useState(initialColor);
  const [bgImage, setBgImage] = useState<string | undefined>(initialImage);

  useEffect(() => {
    if (visible) {
      setColor(initialColor || '#0E7490');
      setBgImage(initialImage);
    }
  }, [visible, initialColor, initialImage]);

  const activeScenic = findScenicTheme(color);
  const soothing = CURATED_THEMES.filter(t => t.category === 'soothing');
  const contrast = CURATED_THEMES.filter(t => t.category === 'contrast');

  const pickImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.85,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        let uri = res.assets[0].uri;
        if (Platform.OS !== 'web') {
          try {
            const ext = uri.split('.').pop()?.split('?')[0] || 'jpg';
            const dest = new File(Paths.document, `list-bg-${Date.now()}.${ext}`);
            new File(uri).copy(dest);
            uri = dest.uri;
          } catch {
            // Fall back to picked URI
          }
        }
        setBgImage(uri);
      }
    } catch {
      // Cancelled or unsupported
    }
  };

  const PreviewContent = () => (
    <View style={s.previewInner}>
      <Text style={s.pvBack}>‹ Lists</Text>
      <Text style={s.pvTitle}>{listName || 'My List'}</Text>
      <View style={[s.pvCard, { backgroundColor: pal.card }]}>
        <View style={[s.pvCircle, { borderColor: color }]} />
        <View style={{ flex: 1 }}>
          <Text style={[s.pvTask, { color: pal.text }]}>Plan Q1 priorities</Text>
          <Text style={[s.pvMeta, { color: pal.muted }]}>Today · 1 of 3</Text>
        </View>
        <Ionicons name="star" size={14} color={color} />
      </View>
      <View style={[s.pvCard, { backgroundColor: pal.card }]}>
        <View style={[s.pvCircle, { borderColor: color, backgroundColor: color }]}>
          <Ionicons name="checkmark" size={10} color="#fff" />
        </View>
        <Text style={[s.pvTask, { color: pal.muted, textDecorationLine: 'line-through', flex: 1 }]}>Morning walk</Text>
        <Ionicons name="star-outline" size={14} color={pal.star} />
      </View>
      <View style={[s.pvInput, { backgroundColor: darkMode ? pal.card : '#ffffffeb' }]}>
        <Ionicons name="add" size={14} color={color} />
        <Text style={{ color: pal.muted, fontSize: 11 }}>Add a task</Text>
      </View>
    </View>
  );

  const CuratedRow = ({ items }: { items: typeof CURATED_THEMES }) => (
    <View style={s.curatedGrid}>
      {items.map(th => {
        const selected = color.toLowerCase() === th.accent.toLowerCase() && !bgImage;
        return (
          <Pressable
            key={th.id}
            onPress={() => { setColor(th.accent); setBgImage(undefined); }}
            style={[s.curatedChip, { borderColor: selected ? th.accent : pal.border, backgroundColor: pal.bg }]}
          >
            <View style={[s.chipDot, { backgroundColor: th.stops[0] }]}>
              <View style={[s.chipInnerDot, { backgroundColor: th.accent }]} />
            </View>
            <Text style={[s.chipTxt, { color: pal.text }]} numberOfLines={1}>{th.name}</Text>
            {selected && <Ionicons name="checkmark-circle" size={15} color={th.accent} />}
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.sheetBg} onPress={onClose}>
        <Pressable style={[s.sheetCard, { backgroundColor: pal.card }]} onPress={e => e.stopPropagation()}>
          <View style={[s.handle, { backgroundColor: pal.border }]} />
          <View style={s.headerRow}>
            <Text style={[s.title, { color: pal.text }]}>Theme & Background</Text>
            <Text style={[s.themeName, { color }]}>{bgImage ? 'Custom photo' : activeScenic.name}</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
            <View style={s.previewFrame}>
              {bgImage ? (
                <ImageBackground source={{ uri: bgImage }} style={s.previewFill} resizeMode="cover">
                  <View style={s.scrim}><PreviewContent /></View>
                </ImageBackground>
              ) : (
                <ScenicBackground accentHex={color} darkMode={darkMode}>
                  <PreviewContent />
                </ScenicBackground>
              )}
            </View>

            <View style={s.imgRow}>
              <Pressable style={[s.imgBtn, { backgroundColor: pal.bg, borderColor: pal.border }]} onPress={pickImage}>
                <Ionicons name="image-outline" size={17} color={color} />
                <Text style={[s.imgBtnTxt, { color: pal.text }]}>
                  {bgImage ? 'Change background image' : 'Upload background image'}
                </Text>
              </Pressable>
              {!!bgImage && (
                <Pressable style={[s.clearBtn, { borderColor: pal.border }]} onPress={() => setBgImage(undefined)}>
                  <Ionicons name="trash-outline" size={16} color={pal.danger} />
                </Pressable>
              )}
            </View>

            <Text style={[s.sec, { color: pal.muted }]}>5 SOOTHING THEMES</Text>
            <CuratedRow items={soothing} />

            <Text style={[s.sec, { color: pal.muted }]}>4 HIGH-CONTRAST THEMES</Text>
            <CuratedRow items={contrast} />

            <Text style={[s.sec, { color: pal.muted }]}>20 COLOR SWATCHES</Text>
            <View style={s.grid}>
              {LIST_COLORS.map(c => {
                const selected = color.toLowerCase() === c.hex.toLowerCase() && !bgImage;
                return (
                  <Pressable
                    key={c.hex}
                    onPress={() => { setColor(c.hex); setBgImage(undefined); }}
                    accessibilityLabel={c.name}
                    style={[s.swatch, { backgroundColor: c.hex }, selected && s.swatchOn]}
                  >
                    {selected && <Ionicons name="checkmark" size={16} color="#fff" />}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={s.actions}>
            <Pressable onPress={onClose}><Text style={[s.actTxt, { color: pal.muted }]}>Cancel</Text></Pressable>
            <Pressable
              style={[s.applyBtn, { backgroundColor: color }]}
              onPress={() => { onSave(color, bgImage); onClose(); }}
            >
              <Text style={s.applyTxt}>Apply theme</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  sheetBg: { flex: 1, backgroundColor: '#0005', justifyContent: 'flex-end' },
  sheetCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: 28, maxHeight: '90%' },
  handle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: '700' },
  themeName: { fontSize: 13, fontWeight: '600' },
  previewFrame: { borderRadius: 14, overflow: 'hidden', marginBottom: 12, height: 186 },
  previewFill: { flex: 1 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.28)' },
  previewInner: { flex: 1, padding: 12 },
  pvBack: { color: '#fff', fontSize: 11, opacity: 0.9 },
  pvTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  pvCard: { borderRadius: 8, padding: 8, marginBottom: 5, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pvCircle: { width: 15, height: 15, borderRadius: 8, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  pvTask: { fontSize: 12 },
  pvMeta: { fontSize: 9.5 },
  pvInput: { borderRadius: 8, padding: 7, marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6 },
  imgRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  imgBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 10, borderWidth: 1, paddingVertical: 10 },
  imgBtnTxt: { fontSize: 13.5, fontWeight: '600' },
  clearBtn: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center' },
  sec: { fontSize: 11.5, fontWeight: '600', marginTop: 8, marginBottom: 6, letterSpacing: 0.5 },
  curatedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  curatedChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  chipDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  chipInnerDot: { width: 8, height: 8, borderRadius: 4 },
  chipTxt: { fontSize: 12.5, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  swatch: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  swatchOn: { borderWidth: 3, borderColor: '#fff' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 18, marginTop: 12 },
  actTxt: { fontSize: 15 },
  applyBtn: { borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  applyTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
