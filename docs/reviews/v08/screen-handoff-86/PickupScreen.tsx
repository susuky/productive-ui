import React from 'react';
import {Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import type {ImageSourcePropType} from 'react-native';
import input from './inputs.json';

export type PickupDraft = {name: string; contact: string; pickupDate: string; notes: string};
export type PickupBook = {id: string; title: string; author: string; price: number};
type Props = {
  book: PickupBook; draft: PickupDraft; cover: ImageSourcePropType; saved: boolean;
  error?: string; onChange: (next: PickupDraft) => void;
  onSave: () => void; onEdit: () => void; onExport: () => void; onImport: () => void;
};

const color = input.tokens;
const bodyFont = Platform.select({web: 'system-ui', ios: 'System', android: 'sans-serif'});
const titleFont = Platform.select({web: 'Yebian Display, serif', ios: 'Georgia', android: 'serif'});
const dateTitle = (value: string) => {
  const parts = value.split('-');
  return parts.length === 3 ? Number(parts[1]) + ' 月 ' + Number(parts[2]) + ' 日取書' : '取書備忘';
};

export function PickupScreen({book, draft, cover, saved, error, onChange, onSave, onEdit, onExport, onImport}: Props) {
  const field = (key: keyof PickupDraft, label: string, multiline = false) => <View style={styles.field} key={key}>
    <Text style={styles.label}>{label}</Text>
    <TextInput accessibilityLabel={label} value={draft[key]} onChangeText={value => onChange({...draft, [key]: value})}
      style={[styles.input, multiline && styles.notes]} multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'} autoCapitalize={key === 'contact' ? 'none' : 'sentences'}
      autoCorrect={key !== 'contact'} placeholder={key === 'pickupDate' ? 'YYYY-MM-DD' : undefined}
      placeholderTextColor={color.muted} />
  </View>;
  return <ScrollView style={styles.page} contentContainerStyle={styles.scroller} keyboardShouldPersistTaps="handled">
    <View style={styles.sheet}>
      <View style={styles.header}>
        <Text style={styles.brand}>頁邊</Text>
        <View style={styles.headerActions}>
          <Pressable accessibilityRole="button" onPress={onImport} style={styles.quiet}><Text style={styles.quietText}>匯入</Text></Pressable>
          {saved && <Pressable accessibilityRole="button" onPress={onExport} style={styles.quiet}><Text style={styles.quietText}>匯出</Text></Pressable>}
        </View>
      </View>
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>{saved ? dateTitle(draft.pickupDate) : '取書備忘'}</Text>
        {saved && <Text accessibilityLiveRegion="polite" style={styles.saved}>已存本機</Text>}
      </View>
      <View style={styles.book}>
        <Image source={cover} accessibilityLabel={book.title + '封面'} style={styles.cover} resizeMode="cover" />
        <View style={styles.bookText}>
          <Text style={styles.bookTitle}>{book.title}</Text>
          <Text style={styles.author}>{book.author}</Text>
          <Text style={styles.price}>NT$ {book.price}</Text>
        </View>
      </View>
      {saved ? <View style={styles.receipt}>
        <Text style={styles.reader}>{draft.name}</Text>
        <Text style={styles.contact}>{draft.contact}</Text>
        {Boolean(draft.notes) && <Text style={styles.noteText}>{draft.notes}</Text>}
        <Pressable accessibilityRole="button" onPress={onEdit} style={styles.primary}><Text style={styles.primaryText}>修改資料</Text></Pressable>
      </View> : <View>
        {field('name', '怎麼稱呼你')}
        {field('contact', '電話或 Email')}
        {field('pickupDate', '取書日期')}
        {field('notes', '給自己的備註', true)}
        {Boolean(error) && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <Pressable accessibilityRole="button" onPress={onSave} style={styles.primary}><Text style={styles.primaryText}>保存取書備忘</Text></Pressable>
        <Text style={styles.localHint}>保存在這台裝置</Text>
      </View>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: color.paper},
  scroller: {flexGrow: 1, alignItems: 'center'},
  sheet: {width: '100%', maxWidth: 560, paddingHorizontal: 24, paddingBottom: 32},
  header: {minHeight: 76, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    gap: 12, borderBottomWidth: 1, borderBottomColor: color.line},
  brand: {fontFamily: titleFont, fontSize: 31, color: color.ink},
  headerActions: {flexDirection: 'row', alignItems: 'center', gap: 2, flexWrap: 'wrap', justifyContent: 'flex-end'},
  quiet: {minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 8},
  quietText: {fontFamily: bodyFont, fontSize: 14, lineHeight: 22, color: color.accent},
  titleRow: {paddingTop: 24, paddingBottom: 20, gap: 8, flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap'},
  title: {fontFamily: titleFont, fontSize: 28, lineHeight: 39, color: color.ink, flexShrink: 1},
  saved: {fontFamily: bodyFont, fontSize: 13, lineHeight: 21, color: color.accent},
  book: {flexDirection: 'row', gap: 20, paddingBottom: 24, marginBottom: 24,
    borderBottomWidth: 1, borderBottomColor: color.line, alignItems: 'center'},
  cover: {width: 90, height: 128, backgroundColor: color.selected},
  bookText: {flex: 1, gap: 8},
  bookTitle: {fontFamily: titleFont, fontSize: 22, lineHeight: 33, color: color.ink},
  author: {fontFamily: bodyFont, fontSize: 15, lineHeight: 24, color: color.muted},
  price: {fontFamily: bodyFont, fontSize: 18, lineHeight: 28, color: color.ink},
  field: {marginBottom: 20, gap: 8},
  label: {fontFamily: bodyFont, fontSize: 14, lineHeight: 22, color: color.ink},
  input: {fontFamily: bodyFont, fontSize: 17, lineHeight: 27, color: color.ink, backgroundColor: color.surface,
    borderWidth: 1, borderColor: color.line, borderRadius: 8, minHeight: 52, paddingHorizontal: 14, paddingVertical: 12},
  notes: {minHeight: 120},
  primary: {minHeight: 52, backgroundColor: color.accent, borderRadius: 8, paddingVertical: 14,
    paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center'},
  primaryText: {fontFamily: bodyFont, fontSize: 17, lineHeight: 26, color: color['on-accent']},
  localHint: {fontFamily: bodyFont, fontSize: 13, lineHeight: 22, color: color.muted, textAlign: 'center', marginTop: 10},
  receipt: {gap: 14},
  reader: {fontFamily: titleFont, fontSize: 23, lineHeight: 35, color: color.ink},
  contact: {fontFamily: bodyFont, fontSize: 16, lineHeight: 26, color: color.muted},
  noteText: {fontFamily: bodyFont, fontSize: 17, lineHeight: 29, color: color.ink, marginBottom: 12},
  error: {fontFamily: bodyFont, fontSize: 15, lineHeight: 24, color: color.red, marginBottom: 12}
});
