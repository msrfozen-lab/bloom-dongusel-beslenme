import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  getNextPeriodDate,
  getDaysUntilNextPeriod,
  getCalendarDays,
  getPeriodDays,
  getOvulationDays,
  isSameDay,
  formatDate,
  formatDateShort,
  calculateCycleLength,
} from '../utils/cycleUtils';
import { scheduleAllNotifications, cancelAllNotifications, requestNotificationPermissions } from '../utils/notifications';
import { SYMPTOMS } from '../data/symptoms';

const KEY_NOTIFS = '@dongusel_notifications_enabled';
const KEY_LOGS  = '@dongusel_daily_logs';

const PHASE_TARGETS = {
  menstruation: { min: 13, max: 15, label: 'Menstrüasyon' },
  follicular:   { min: 13, max: 15, label: 'Foliküler' },
  ovulation:    { min: 13, max: 15, label: 'Ovülasyon' },
  luteal:       { min: 12, max: 13, label: 'Luteal' },
};

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS_TR = [
  'Ocak','Şubat','Mart','Nisan','Mayıs','Haziran',
  'Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık',
];

export default function CyclesScreen({ cycles, onAddCycle, onDeleteCycle, onBack }) {
  const insets = useSafeAreaInsets();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const latestCycle = cycles[cycles.length - 1];
  const avgLength = cycles.length > 1
    ? Math.round(cycles.slice(1).reduce((sum, c) => sum + (c.length || 28), 0) / (cycles.length - 1))
    : (latestCycle?.length || 28);

  const nextPeriod = latestCycle ? getNextPeriodDate(latestCycle.startDate, latestCycle.length || avgLength) : null;
  const daysUntil = latestCycle ? getDaysUntilNextPeriod(latestCycle.startDate, latestCycle.length || avgLength) : null;

  // Calendar state
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // Geçmiş + tahmin edilen adet günleri (aynı renk)
  const periodDays = getPeriodDays(cycles);
  if (nextPeriod) {
    for (let i = 0; i < 5; i++) {
      const d = new Date(nextPeriod);
      d.setDate(d.getDate() + i);
      periodDays.add(d.toISOString().slice(0, 10));
    }
  }

  // Geçmiş + tahmin edilen ovülasyon günleri (aynı renk)
  const ovulationDays = getOvulationDays(cycles);
  if (nextPeriod) {
    const d = new Date(nextPeriod);
    d.setDate(d.getDate() + (avgLength - 14));
    ovulationDays.add(d.toISOString().slice(0, 10));
  }

  const calDays = getCalendarDays(calYear, calMonth);

  // Add cycle modal
  const [modalVisible, setModalVisible] = useState(false);
  const [newDate, setNewDate] = useState(new Date());
  const [newDateSelected, setNewDateSelected] = useState(false);
  const [newEndDate, setNewEndDate] = useState(new Date());
  const [newEndDateSelected, setNewEndDateSelected] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [validationError, setValidationError] = useState(null);

  // Expanded history item
  const [expandedIdx, setExpandedIdx] = useState(null);

  // Performance data
  const [dailyLogs, setDailyLogs] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY_LOGS).then(val => {
      if (val) setDailyLogs(JSON.parse(val));
    });
  }, []);

  // Group logs by phaseId and compute averages
  // 0 girilen günler ortalamaya dahil edilmez — sadece gerçek veri olan günler sayılır
  const phaseStats = Object.keys(PHASE_TARGETS).map(phaseId => {
    const phaseLogs     = dailyLogs.filter(l => l.phaseId === phaseId);
    const fastingLogs   = phaseLogs.filter(l => l.fastingHours > 0);
    const waterLogs     = phaseLogs.filter(l => l.waterGlasses > 0);

    const avgFasting = fastingLogs.length
      ? Math.round((fastingLogs.reduce((s, l) => s + l.fastingHours, 0) / fastingLogs.length) * 10) / 10
      : null;
    const avgWater = waterLogs.length
      ? Math.round((waterLogs.reduce((s, l) => s + l.waterGlasses, 0) / waterLogs.length) * 10) / 10
      : null;

    const target  = PHASE_TARGETS[phaseId];
    const onTarget = avgFasting !== null && avgFasting >= target.min;

    // En sık semptomlar
    const symptomCounts = {};
    phaseLogs.forEach(l => {
      (l.symptoms || []).forEach(sId => {
        symptomCounts[sId] = (symptomCounts[sId] || 0) + 1;
      });
    });
    const topSymptoms = Object.entries(symptomCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);

    return { phaseId, label: target.label, avgFasting, avgWater, target, onTarget, count: phaseLogs.length, topSymptoms };
  });

  // Notification toggle
  const [notifsEnabled, setNotifsEnabled] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY_NOTIFS).then(val => {
      if (val !== null) setNotifsEnabled(val === '1');
    });
  }, []);

  const handleNotifToggle = async (value) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          'İzin Gerekli',
          'Bildirimler için telefon ayarlarından uygulama iznini açmanız gerekiyor.',
          [{ text: 'Tamam' }]
        );
        return; // toggle açılmaz, state değişmez
      }
      setNotifsEnabled(true);
      await AsyncStorage.setItem(KEY_NOTIFS, '1');
      const latest = cycles[cycles.length - 1];
      if (latest) scheduleAllNotifications(latest.startDate, latest.length || 28);
    } else {
      setNotifsEnabled(false);
      await AsyncStorage.setItem(KEY_NOTIFS, '0');
      cancelAllNotifications();
    }
  };

  const toMs = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x.getTime(); };

  const validateNewDate = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const now = new Date(); now.setHours(0, 0, 0, 0);

    // Future date not allowed
    if (d > now) return 'Gelecek bir tarih girilemez.';

    // Duplicate check
    if (cycles.some(c => toMs(c.startDate) === d.getTime())) {
      return 'Bu tarih zaten kayıtlı.';
    }

    // Find the nearest prev and next cycles by date
    let prev = null, next = null;
    for (const c of cycles) {
      const ms = toMs(c.startDate);
      if (ms < d.getTime()) {
        if (!prev || ms > toMs(prev.startDate)) prev = c;
      } else {
        if (!next || ms < toMs(next.startDate)) next = c;
      }
    }

    if (prev) {
      const diff = Math.round((d.getTime() - toMs(prev.startDate)) / (1000 * 60 * 60 * 24));
      if (diff < 21) return `Önceki kayıtla arası ${diff} gün. En az 21 gün olmalı.`;
    }
    if (next) {
      const diff = Math.round((toMs(next.startDate) - d.getTime()) / (1000 * 60 * 60 * 24));
      if (diff < 21) return `Sonraki kayıtla arası ${diff} gün. En az 21 gün olmalı.`;
    }

    return null;
  };

  // Find prev cycle just before newDate (for length preview)
  const getPrevCycle = (date) => {
    const d = new Date(date); d.setHours(0,0,0,0);
    let prev = null;
    for (const c of cycles) {
      const ms = toMs(c.startDate);
      if (ms < d.getTime()) {
        if (!prev || ms > toMs(prev.startDate)) prev = c;
      }
    }
    return prev;
  };

  const handleAddCycle = () => {
    const error = validateNewDate(newDate);
    if (error) { setValidationError(error); return; }
    onAddCycle(newDate, newEndDateSelected ? newEndDate : null);
    setModalVisible(false);
    setNewDateSelected(false);
    setNewEndDateSelected(false);
    setValidationError(null);
    setNewDate(new Date());
    setNewEndDate(new Date());
  };

  const closeModal = () => {
    setModalVisible(false);
    setNewDateSelected(false);
    setNewEndDateSelected(false);
    setValidationError(null);
    setNewDate(new Date());
    setNewEndDate(new Date());
  };

  const prevMonth = () => {
    if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11); }
    else setCalMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0); }
    else setCalMonth(m => m + 1);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Header */}
      <LinearGradient colors={['#C4788A', '#A55A6C']} style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Döngülerim</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>

        {/* ── 1. Next Period Card ── */}
        {nextPeriod ? (
          <View style={styles.nextCard}>
            <Text style={styles.nextCardLabel}>Sonraki Tahmini Adet</Text>
            <Text style={styles.nextCardDate}>{formatDate(nextPeriod)}</Text>
            <View style={styles.nextCardBadge}>
              <Text style={styles.nextCardBadgeText}>
                {daysUntil > 0
                  ? `${daysUntil} gün kaldı`
                  : daysUntil === 0
                  ? 'Bugün bekleniyor'
                  : `${Math.abs(daysUntil)} gün geçti`}
              </Text>
            </View>
            <Text style={styles.nextCardSub}>
              Ortalama döngü uzunluğu: {avgLength} gün
            </Text>
          </View>
        ) : (
          <View style={styles.nextCardEmpty}>
            <Text style={styles.nextCardEmptyText}>
              Tahmin için en az bir döngü kaydı gerekiyor.
            </Text>
          </View>
        )}

        {/* ── 2. Calendar ── */}
        <View style={styles.calendarCard}>
          {/* Month navigation */}
          <View style={styles.calNavRow}>
            <TouchableOpacity onPress={prevMonth} style={styles.calNavBtn}>
              <Text style={styles.calNavArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.calMonthTitle}>
              {MONTHS_TR[calMonth]} {calYear}
            </Text>
            <TouchableOpacity onPress={nextMonth} style={styles.calNavBtn}>
              <Text style={styles.calNavArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Weekday headers */}
          <View style={styles.calWeekRow}>
            {WEEKDAYS.map(d => (
              <Text key={d} style={styles.calWeekDay}>{d}</Text>
            ))}
          </View>

          {/* Days grid */}
          <View style={styles.calGrid}>
            {calDays.map((day, i) => {
              if (!day) return <View key={`empty-${i}`} style={styles.calCell} />;

              const dateStr = day.toISOString().slice(0, 10);
              const isToday     = isSameDay(day, today);
              const isPeriod    = periodDays.has(dateStr);
              const isOvulation = ovulationDays.has(dateStr);

              return (
                <View key={dateStr} style={styles.calCell}>
                  <View style={[
                    styles.calDayInner,
                    isPeriod && styles.calDayPeriod,
                    isOvulation && !isPeriod && styles.calDayOvulation,
                    isToday && !isPeriod && !isOvulation && styles.calDayToday,
                  ]}>
                    <Text style={[
                      styles.calDayText,
                      (isPeriod || isOvulation || isToday) && styles.calDayMarkedText,
                    ]}>
                      {day.getDate()}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#C0392B' }]} />
              <Text style={styles.legendText}>Adet günleri</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#D4846A' }]} />
              <Text style={styles.legendText}>Ovülasyon</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#7D3C98' }]} />
              <Text style={styles.legendText}>Bugün</Text>
            </View>
          </View>
        </View>

        {/* ── 3. Past Cycles ── */}
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Geçmiş Döngüler</Text>

          {cycles.length === 0 && (
            <Text style={styles.historyEmpty}>Henüz döngü kaydı yok.</Text>
          )}

          {[...cycles].reverse().map((cycle, i) => {
            const realIdx = cycles.length - 1 - i;
            const isExpanded = expandedIdx === realIdx;
            const nextCycle = cycles[realIdx + 1];
            const length = cycle.length || 28;
            const ovDay = new Date(cycle.startDate);
            ovDay.setDate(ovDay.getDate() + (length - 14));

            return (
              <TouchableOpacity
                key={realIdx}
                style={styles.historyItem}
                onPress={() => setExpandedIdx(isExpanded ? null : realIdx)}
                activeOpacity={0.8}
              >
                <View style={styles.historyItemTop}>
                  <View>
                    <Text style={styles.historyItemDate}>
                      {formatDateShort(cycle.startDate)}
                    </Text>
                    <Text style={styles.historyItemLength}>
                      {length} günlük döngü
                    </Text>
                  </View>
                  <View style={styles.historyItemRight}>
                    <View style={[styles.historyBadge, { backgroundColor: '#FAE8EC' }]}>
                      <Text style={styles.historyBadgeText}>{length} gün</Text>
                    </View>
                    <Text style={styles.historyChevron}>{isExpanded ? '▲' : '▼'}</Text>
                  </View>
                </View>

                {isExpanded && (
                  <View style={styles.historyDetail}>
                    <DetailRow label="Başlangıç" value={formatDate(cycle.startDate)} />
                    <DetailRow
                      label="Tahmini bitiş (adet)"
                      value={(() => {
                        const end = new Date(cycle.startDate);
                        end.setDate(end.getDate() + 4);
                        return formatDate(end);
                      })()}
                    />
                    <DetailRow label="Tahmini ovülasyon" value={formatDate(ovDay)} />
                    <DetailRow label="Döngü uzunluğu" value={`${length} gün`} />
                    {nextCycle && (
                      <DetailRow
                        label="Sonraki döngü başlangıcı"
                        value={formatDateShort(nextCycle.startDate)}
                      />
                    )}
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => {
                        Alert.alert(
                          'Kaydı Sil',
                          `${formatDateShort(cycle.startDate)} tarihli döngü kaydı silinsin mi?`,
                          [
                            { text: 'İptal', style: 'cancel' },
                            {
                              text: 'Sil',
                              style: 'destructive',
                              onPress: () => {
                                setExpandedIdx(null);
                                onDeleteCycle(cycle.startDate);
                              },
                            },
                          ]
                        );
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.deleteBtnText}>Kaydı Sil</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── 4. Performans ── */}
        <View style={styles.perfSection}>
          <Text style={styles.perfTitle}>Performans</Text>

          {/* Döngü uzunlukları */}
          <View style={styles.perfCard}>
            <Text style={styles.perfCardTitle}>📊 Döngü Uzunlukları</Text>
            {cycles.length < 2 ? (
              <Text style={styles.perfEmpty}>En az 2 döngü kaydı gerekiyor.</Text>
            ) : (
              <>
                <View style={styles.cycleBarRow}>
                  {cycles.slice(-8).map((c, i) => {
                    const len = c.length || 28;
                    const maxLen = Math.max(...cycles.slice(-8).map(x => x.length || 28));
                    const barH = Math.max(20, (len / maxLen) * 72);
                    return (
                      <View key={i} style={styles.cycleBarItem}>
                        <Text style={styles.cycleBarValue}>{len}</Text>
                        <View style={[styles.cycleBar, { height: barH, backgroundColor: '#C4788A' }]} />
                        <Text style={styles.cycleBarLabel}>{i + 1}</Text>
                      </View>
                    );
                  })}
                </View>
                <Text style={styles.perfAvg}>
                  Ortalama: <Text style={{ fontWeight: '700', color: '#C4788A' }}>{avgLength} gün</Text>
                </Text>
              </>
            )}
          </View>

          {/* Faz bazlı oruç & su */}
          <View style={styles.perfCard}>
            <Text style={styles.perfCardTitle}>⏱ Faz Bazlı Oruç & Su</Text>
            {dailyLogs.length === 0 ? (
              <Text style={styles.perfEmpty}>Henüz günlük kayıt yok. Ana ekrandan "Bugünü kaydet" ile başla.</Text>
            ) : (
              phaseStats.map(stat => (
                <View key={stat.phaseId} style={styles.phaseStatRow}>
                  <View style={styles.phaseStatLeft}>
                    <Text style={styles.phaseStatLabel}>{stat.label}</Text>
                    <Text style={styles.phaseStatSub}>Hedef: {stat.target.min}–{stat.target.max} saat oruç</Text>
                    {stat.topSymptoms.length > 0 && (
                      <View style={styles.phaseStatSymptomRow}>
                        {stat.topSymptoms.map(id => {
                          const s = SYMPTOMS.find(s => s.id === id);
                          return s ? (
                            <View key={id} style={styles.phaseStatSymptomBadge}>
                              <Text style={styles.phaseStatSymptomEmoji}>{s.emoji}</Text>
                              <Text style={styles.phaseStatSymptomLabel}>{s.label}</Text>
                            </View>
                          ) : null;
                        })}
                      </View>
                    )}
                  </View>
                  {stat.avgFasting !== null ? (
                    <View style={styles.phaseStatRight}>
                      <View style={styles.phaseStatBadge}>
                        <Text style={[styles.phaseStatBadgeText, { color: stat.onTarget ? '#2E7D32' : '#C4788A' }]}>
                          ⏱ {stat.avgFasting}s {stat.onTarget ? '✓' : ''}
                        </Text>
                      </View>
                      <View style={[styles.phaseStatBadge, { backgroundColor: '#EBF5FB' }]}>
                        <Text style={[styles.phaseStatBadgeText, { color: '#1A6E9E' }]}>
                          💧 {stat.avgWater ?? '—'} bardak
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={styles.perfEmpty}>—</Text>
                  )}
                </View>
              ))
            )}
          </View>
        </View>

        {/* ── 5. Notification Toggle ── */}
        <View style={styles.notifCard}>
          <View style={styles.notifRow}>
            <View style={styles.notifTextGroup}>
              <Text style={styles.notifTitle}>Bildirimler</Text>
              <Text style={styles.notifDesc}>
                {notifsEnabled
                  ? 'Günlük faz ve oruç hatırlatmaları açık'
                  : 'Bildirimler kapalı'}
              </Text>
            </View>
            <Switch
              value={notifsEnabled}
              onValueChange={handleNotifToggle}
              trackColor={{ false: '#E8D0D8', true: '#C4788A' }}
              thumbColor={notifsEnabled ? '#fff' : '#fff'}
              ios_backgroundColor="#E8D0D8"
            />
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Add Cycle Modal ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>🌸 Adet Başladı</Text>
            <Text style={styles.modalDesc}>
              Başlangıç ve bitiş tarihini gir. Bitiş tarihini bilmiyorsan boş bırakabilirsin.
            </Text>

            {/* Başlangıç tarihi */}
            <Text style={styles.dateLabel}>Başlangıç tarihi</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => { setShowPicker(true); setShowEndPicker(false); }}
              activeOpacity={0.8}
            >
              <Text style={styles.dateButtonIcon}>📅</Text>
              <Text style={styles.dateButtonText}>
                {newDateSelected ? formatDate(newDate) : 'Tarih seçin'}
              </Text>
            </TouchableOpacity>

            {showPicker && (
              <DateTimePicker
                value={newDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowPicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setNewDate(selectedDate);
                    setNewDateSelected(true);
                    setValidationError(null);
                    if (newEndDateSelected && selectedDate > newEndDate) setNewEndDateSelected(false);
                  }
                }}
                maximumDate={new Date()}
              />
            )}

            {validationError && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {validationError}</Text>
              </View>
            )}

            {/* Bitiş tarihi */}
            {newDateSelected && !validationError && (
              <>
                <Text style={[styles.dateLabel, { marginTop: 12 }]}>
                  Bitiş tarihi <Text style={styles.dateLabelOptional}>(isteğe bağlı)</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.dateButton, !newEndDateSelected && { borderStyle: 'dashed' }]}
                  onPress={() => { setShowEndPicker(true); setShowPicker(false); }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dateButtonIcon}>🗓️</Text>
                  <Text style={[styles.dateButtonText, !newEndDateSelected && { color: '#B08090' }]}>
                    {newEndDateSelected ? formatDate(newEndDate) : 'Bitiş tarihi seç'}
                  </Text>
                </TouchableOpacity>

                {showEndPicker && (
                  <DateTimePicker
                    value={newEndDateSelected ? newEndDate : newDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setShowEndPicker(Platform.OS === 'ios');
                      if (selectedDate) { setNewEndDate(selectedDate); setNewEndDateSelected(true); }
                    }}
                    minimumDate={newDate}
                    maximumDate={new Date()}
                  />
                )}
              </>
            )}

            {newDateSelected && !validationError && getPrevCycle(newDate) && (
              <View style={styles.previewBox}>
                <Text style={styles.previewText}>
                  Döngü uzunluğu:{' '}
                  <Text style={{ fontWeight: '700', color: '#C4788A' }}>
                    {calculateCycleLength(getPrevCycle(newDate).startDate, newDate)} gün
                  </Text>
                  {newEndDateSelected && (
                    <Text style={{ color: '#9B7090' }}>
                      {'  ·  '}Adet süresi:{' '}
                      <Text style={{ fontWeight: '700', color: '#C4788A' }}>
                        {Math.round((newEndDate - newDate) / (1000 * 60 * 60 * 24)) + 1} gün
                      </Text>
                    </Text>
                  )}
                </Text>
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={closeModal}
              >
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmBtn, (!newDateSelected || !!validationError) && { backgroundColor: '#DDB8C4' }]}
                onPress={handleAddCycle}
                disabled={!newDateSelected || !!validationError}
              >
                <Text style={styles.modalConfirmText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF0F3' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backBtn: { padding: 8 },
  backText: { fontSize: 28, color: '#fff', fontWeight: '300', lineHeight: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  addBtn: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  scroll: { flex: 1 },

  // Next period card
  nextCard: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderTopWidth: 4,
    borderTopColor: '#C4788A',
  },
  nextCardLabel: { fontSize: 11, color: '#9B7090', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  nextCardDate: { fontSize: 22, fontWeight: '800', color: '#4A2040', marginBottom: 10 },
  nextCardBadge: { backgroundColor: '#FAE8EC', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6, marginBottom: 10 },
  nextCardBadgeText: { fontSize: 14, fontWeight: '700', color: '#C4788A' },
  nextCardSub: { fontSize: 12, color: '#B08090' },
  nextCardEmpty: { margin: 16, backgroundColor: '#fff', borderRadius: 20, padding: 20, alignItems: 'center' },
  nextCardEmptyText: { fontSize: 13, color: '#9B7090', textAlign: 'center' },

  // Calendar
  calendarCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  calNavRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  calNavBtn: { padding: 8 },
  calNavArrow: { fontSize: 22, color: '#C4788A', fontWeight: '600' },
  calMonthTitle: { fontSize: 15, fontWeight: '700', color: '#4A2040' },
  calWeekRow: { flexDirection: 'row', marginBottom: 4 },
  calWeekDay: { flex: 1, textAlign: 'center', fontSize: 11, color: '#B08090', fontWeight: '600' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: '14.28%', alignItems: 'center', paddingVertical: 2 },
  calDayInner: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  calDayPeriod: { backgroundColor: '#C0392B' },
  calDayOvulation: { backgroundColor: '#D4846A' },
  calDayToday: { backgroundColor: '#7D3C98' },
  calDayText: { fontSize: 13, color: '#4A2040' },
  calDayMarkedText: { color: '#fff', fontWeight: '700' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#FAE8EC' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: '#9B7090' },

  // History
  historySection: { marginHorizontal: 16 },
  historyTitle: { fontSize: 16, fontWeight: '700', color: '#4A2040', marginBottom: 12 },
  historyEmpty: { fontSize: 13, color: '#9B7090', textAlign: 'center', paddingVertical: 20 },
  historyItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  historyItemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyItemDate: { fontSize: 15, fontWeight: '700', color: '#4A2040', marginBottom: 2 },
  historyItemLength: { fontSize: 12, color: '#9B7090' },
  historyItemRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  historyBadgeText: { fontSize: 12, fontWeight: '700', color: '#C4788A' },
  historyChevron: { fontSize: 11, color: '#C4788A', fontWeight: '700' },
  historyDetail: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#FAE8EC' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  detailLabel: { fontSize: 12, color: '#9B7090' },
  detailValue: { fontSize: 12, fontWeight: '600', color: '#4A2040' },
  deleteBtn: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E8A0A0',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
  },
  deleteBtnText: { fontSize: 13, fontWeight: '700', color: '#C0392B' },

  // Performance section
  perfSection: { marginHorizontal: 16, marginTop: 8 },
  perfTitle: { fontSize: 16, fontWeight: '700', color: '#4A2040', marginBottom: 12 },
  perfCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  perfCardTitle: { fontSize: 14, fontWeight: '700', color: '#4A2040', marginBottom: 14 },
  perfEmpty: { fontSize: 12, color: '#9B7090', textAlign: 'center', paddingVertical: 8 },
  perfAvg: { fontSize: 12, color: '#9B7090', textAlign: 'center', marginTop: 10 },

  cycleBarRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 96 },
  cycleBarItem: { alignItems: 'center', flex: 1 },
  cycleBarValue: { fontSize: 10, color: '#C4788A', fontWeight: '700', marginBottom: 3 },
  cycleBar: { width: 18, borderRadius: 4 },
  cycleBarLabel: { fontSize: 9, color: '#9B7090', marginTop: 3 },

  phaseStatRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#FAE8EC' },
  phaseStatLeft: { flex: 1 },
  phaseStatLabel: { fontSize: 13, fontWeight: '600', color: '#4A2040' },
  phaseStatSub: { fontSize: 11, color: '#9B7090', marginTop: 1 },
  phaseStatSymptomRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  phaseStatSymptomBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FAF0F4', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3 },
  phaseStatSymptomEmoji: { fontSize: 11 },
  phaseStatSymptomLabel: { fontSize: 10, color: '#9B7090', fontWeight: '500' },
  phaseStatRight: { flexDirection: 'row', gap: 6 },
  phaseStatBadge: { backgroundColor: '#FAE8EC', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  phaseStatBadgeText: { fontSize: 11, fontWeight: '600' },

  // Notification toggle
  notifCard: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notifTextGroup: { flex: 1, marginRight: 12 },
  notifTitle: { fontSize: 15, fontWeight: '700', color: '#4A2040', marginBottom: 3 },
  notifDesc: { fontSize: 12, color: '#9B7090', lineHeight: 17 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#4A2040', marginBottom: 8 },
  modalDesc: { fontSize: 14, color: '#9B7090', lineHeight: 20, marginBottom: 20 },
  dateLabel: { fontSize: 12, fontWeight: '700', color: '#9B7090', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  dateLabelOptional: { fontSize: 11, fontWeight: '400', color: '#B08090', textTransform: 'none' },
  dateButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDF0F3', borderRadius: 14, borderWidth: 1.5, borderColor: '#E8BCC8', paddingVertical: 14, paddingHorizontal: 18, marginBottom: 12 },
  dateButtonIcon: { fontSize: 20, marginRight: 10 },
  dateButtonText: { fontSize: 15, color: '#4A2040', fontWeight: '500' },
  previewBox: { backgroundColor: '#FAE8EC', borderRadius: 12, padding: 12, marginBottom: 16 },
  previewText: { fontSize: 14, color: '#6E5060', textAlign: 'center' },
  errorBox: { backgroundColor: '#FFF0F0', borderRadius: 12, borderWidth: 1, borderColor: '#F5B7B1', padding: 12, marginBottom: 12 },
  errorText: { fontSize: 13, color: '#C0392B', lineHeight: 19 },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalCancelBtn: { flex: 1, borderRadius: 14, borderWidth: 1.5, borderColor: '#E8BCC8', paddingVertical: 14, alignItems: 'center' },
  modalCancelText: { fontSize: 15, color: '#9B7090', fontWeight: '600' },
  modalConfirmBtn: { flex: 1, borderRadius: 14, backgroundColor: '#C4788A', paddingVertical: 14, alignItems: 'center' },
  modalConfirmText: { fontSize: 15, color: '#fff', fontWeight: '700' },
});
