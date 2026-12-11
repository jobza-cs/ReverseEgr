import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, haptic } from '@/components/ui';
import { HABITS, SLOT_META, SLOTS, type Slot } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function HabitsTab() {
  const insets = useSafeAreaInsets();
  const { state, addHabit, removeHabit } = useStore();
  const [filter, setFilter] = useState<Slot | 'all'>('all');
  const slotOf = (id: string) => SLOTS.find((s) => state.routine[s].includes(id));
  const list = HABITS.filter((h) => filter === 'all' || h.slot === filter);

  return (
    <ScrollView style={{ backgroundColor: C.cream }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 40, paddingHorizontal: 18 }}>
      <Text style={styles.h1}>Habit library</Text>
      <Text style={styles.sub}>Add habits to your rituals. Tip: add one at a time, and only when the last one feels easy.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 16 }}>
        {(['all', ...SLOTS] as const).map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filter, filter === f && styles.filterOn]}>
            <Text style={[styles.filterText, filter === f && { color: '#fff' }]}>
              {f === 'all' ? 'All' : `${SLOT_META[f].emoji} ${f[0].toUpperCase()}${f.slice(1)}`}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ gap: 10 }}>
        {list.map((h) => {
          const inSlot = slotOf(h.id);
          return (
            <View key={h.id} style={styles.row}>
              <View style={styles.emoji}><Text style={{ fontSize: 26 }}>{h.emoji}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{h.name}</Text>
                <Text style={styles.tip} numberOfLines={2}>{h.tip}</Text>
                {inSlot && (
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
                    {SLOTS.map((s) => (
                      <Pressable key={s} onPress={() => { haptic(); addHabit(h.id, s); }}
                        style={[styles.slot, inSlot === s && { backgroundColor: SLOT_META[s].color, borderColor: SLOT_META[s].color }]}>
                        <Text style={[styles.slotText, inSlot === s && { color: '#fff' }]}>{SLOT_META[s].emoji}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
              <Pressable
                accessibilityLabel={inSlot ? `Remove ${h.name}` : `Add ${h.name}`}
                onPress={() => { haptic(); if (inSlot) removeHabit(h.id); else addHabit(h.id, h.slot); }}
                style={[styles.add, inSlot && { backgroundColor: C.green }]}>
                <Text style={styles.addText}>{inSlot ? '✓' : '+'}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { color: C.ink, fontSize: 30, fontWeight: '900' },
  sub: { color: C.muted, fontSize: 14, marginTop: 6, lineHeight: 20 },
  filter: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  filterOn: { backgroundColor: C.ink, borderColor: C.ink },
  filterText: { color: C.ink, fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 18, padding: 14 },
  emoji: { width: 50, height: 50, borderRadius: 16, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center' },
  name: { color: C.ink, fontWeight: '800', fontSize: 16 },
  tip: { color: C.muted, fontSize: 13, marginTop: 2, lineHeight: 18 },
  slot: { width: 34, height: 26, borderRadius: 13, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  slotText: { fontSize: 13 },
  add: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' },
  addText: { color: '#fff', fontSize: 20, fontWeight: '900', marginTop: -1 },
});
