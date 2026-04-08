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
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getCurrentPhase, getNextPhaseName, getDaysUntilNextPhase, calculateCycleLength } from '../utils/cycleUtils';
import { PHASES } from '../data/phases';
import { EDUCATION } from '../data/education';
import { EXERCISES } from '../data/exercises';
import { SYMPTOMS } from '../data/symptoms';

const TABS = [
  { id: 'oruç', label: 'Oruç' },
  { id: 'beslenme', label: 'Beslenme' },
  { id: 'hormonlar', label: 'Hormonlar' },
  { id: 'gıdalar', label: 'Gıdalar' },
  { id: 'egzersiz', label: 'Egzersiz' },
];

export default function HomeScreen({ periodStartDate, cycleLength, userName, onNewCycle, onOpenCycles, onOpenSettings, remoteContent }) {
  const CONTENT = remoteContent?.education || EDUCATION;
  const insets = useSafeAreaInsets();
  const { phase, dayInCycle } = getCurrentPhase(periodStartDate, cycleLength);
  const [activeTab, setActiveTab] = useState('oruç');
  const [newCycleModalVisible, setNewCycleModalVisible] = useState(false);
  const [newCycleDate, setNewCycleDate] = useState(new Date());
  const [newCycleEndDate, setNewCycleEndDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [newCycleDateSelected, setNewCycleDateSelected] = useState(false);
  const [newCycleEndDateSelected, setNewCycleEndDateSelected] = useState(false);
  const [newCycleError, setNewCycleError] = useState(null);

  const daysLeft = getDaysUntilNextPhase(dayInCycle, cycleLength);
  const nextPhase = getNextPhaseName(phase.id);
  const progress = dayInCycle / cycleLength;

  const todayKey = new Date().toISOString().slice(0, 10);
  const KEY_LOGS = '@dongusel_daily_logs';

  const [todayLog, setTodayLog] = useState(null);
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [logFasting, setLogFasting] = useState(0);
  const [logWater, setLogWater] = useState(0);
  const [logSymptoms, setLogSymptoms] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY_LOGS).then(val => {
      if (!val) return;
      const logs = JSON.parse(val);
      const found = logs.find(l => l.date === todayKey);
      if (found) setTodayLog(found);
    });
  }, []);

  const openLogModal = () => {
    setLogFasting(todayLog?.fastingHours ?? 0);
    setLogWater(todayLog?.waterGlasses ?? 0);
    setLogSymptoms(todayLog?.symptoms ?? []);
    setLogModalVisible(true);
  };

  const saveLog = async () => {
    const entry = { date: todayKey, fastingHours: logFasting, waterGlasses: logWater, phaseId: phase.id, symptoms: logSymptoms };
    const val = await AsyncStorage.getItem(KEY_LOGS);
    const logs = val ? JSON.parse(val) : [];
    const others = logs.filter(l => l.date !== todayKey);
    await AsyncStorage.setItem(KEY_LOGS, JSON.stringify([...others, entry]));
    setTodayLog(entry);
    setLogModalVisible(false);
  };

  const validateNewCycleDate = (date) => {
    const d = new Date(date); d.setHours(0, 0, 0, 0);
    const prev = new Date(periodStartDate); prev.setHours(0, 0, 0, 0);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    if (d > now) return 'Gelecek bir tarih girilemez.';
    const diff = Math.round((d - prev) / (1000 * 60 * 60 * 24));
    if (diff < 21) return `Önceki döngüyle arası ${diff} gün. En az 21 gün olmalı.`;
    return null;
  };

  const handleNewCycleConfirm = () => {
    const error = validateNewCycleDate(newCycleDate);
    if (error) { setNewCycleError(error); return; }
    const computedLength = calculateCycleLength(periodStartDate, newCycleDate);
    onNewCycle(newCycleDate, newCycleEndDateSelected ? newCycleEndDate : null, computedLength);
    setNewCycleModalVisible(false);
    setNewCycleDateSelected(false);
    setNewCycleEndDateSelected(false);
    setNewCycleError(null);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: phase.colorLight }]} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <LinearGradient
          colors={phase.colorGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerCard, { paddingTop: insets.top + 14 }]}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.appNameSmall}>🌸 Döngüsel Beslenme</Text>
              <Text style={styles.dateText}>
                {userName ? `Merhaba, ${userName} · ` : 'Bugün · '}Gün {dayInCycle} / {cycleLength}
              </Text>
            </View>
            <View style={styles.headerBtns}>
              <TouchableOpacity onPress={onOpenCycles} style={styles.headerBtn}>
                <Text style={styles.headerBtnText}>📊</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onOpenSettings} style={styles.headerBtn}>
                <Text style={styles.headerBtnText}>⚙️</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.phaseHero}>
            <Text style={styles.phaseEmoji}>{phase.emoji}</Text>
            <Text style={styles.phaseName}>{phase.name} Fazı</Text>
            <Text style={styles.phaseDays}>{phase.days}</Text>
          </View>

          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>Gün 1</Text>
            <Text style={styles.progressLabel}>Gün {cycleLength}</Text>
          </View>

          <View style={styles.nextPhaseBadge}>
            <Text style={styles.nextPhaseText}>
              {daysLeft} gün sonra → {nextPhase}
            </Text>
          </View>
        </LinearGradient>

        {/* PHASE PILLS — 2×2 grid */}
        <View style={styles.pillsGrid}>
          {Object.values(PHASES).map((p) => (
            <View
              key={p.id}
              style={[styles.phasePill, p.id === phase.id && { backgroundColor: phase.colorPrimary }]}
            >
              <Text style={styles.pillEmoji}>{p.emoji}</Text>
              <Text style={[styles.pillName, p.id === phase.id && { color: '#fff' }]}>{p.name}</Text>
            </View>
          ))}
        </View>

        {/* GÜNLÜK GİRİŞ KARTI */}
        <TouchableOpacity
          style={[styles.dailyCard, { borderLeftColor: phase.colorPrimary }]}
          onPress={openLogModal}
          activeOpacity={0.8}
        >
          {todayLog ? (
            <View>
              <View style={styles.dailyCardRow}>
                <View style={styles.dailyCardItem}>
                  <Text style={styles.dailyCardEmoji}>⏱</Text>
                  <Text style={[styles.dailyCardValue, { color: phase.colorPrimary }]}>{todayLog.fastingHours} saat</Text>
                  <Text style={styles.dailyCardLabel}>oruç</Text>
                </View>
                <View style={styles.dailyCardDivider} />
                <View style={styles.dailyCardItem}>
                  <Text style={styles.dailyCardEmoji}>💧</Text>
                  <Text style={[styles.dailyCardValue, { color: phase.colorPrimary }]}>{todayLog.waterGlasses} bardak</Text>
                  <Text style={styles.dailyCardLabel}>su</Text>
                </View>
                <Text style={[styles.dailyCardEdit, { color: phase.colorPrimary }]}>Düzenle ›</Text>
              </View>
              {todayLog.symptoms?.length > 0 && (
                <View style={styles.dailyCardSymptomRow}>
                  {todayLog.symptoms.map(id => {
                    const s = SYMPTOMS.find(s => s.id === id);
                    return s ? (
                      <View key={id} style={[styles.dailyCardSymptomBadge, { backgroundColor: phase.colorLight }]}>
                        <Text style={styles.dailyCardSymptomEmoji}>{s.emoji}</Text>
                        <Text style={[styles.dailyCardSymptomLabel, { color: phase.colorPrimary }]}>{s.label}</Text>
                      </View>
                    ) : null;
                  })}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.dailyCardRow}>
              <Text style={styles.dailyCardEmoji}>✏️</Text>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.dailyCardCta, { color: phase.colorPrimary }]}>Bugünü kaydet</Text>
                <View style={styles.dailyCardHintRow}>
                  <Text style={styles.dailyCardHintItem}>⏱ Oruç</Text>
                  <Text style={styles.dailyCardHintDot}>·</Text>
                  <Text style={styles.dailyCardHintItem}>💧 Su</Text>
                  <Text style={styles.dailyCardHintDot}>·</Text>
                  <Text style={styles.dailyCardHintItem}>🩺 Semptomlar</Text>
                </View>
              </View>
              <Text style={[styles.dailyCardEdit, { color: phase.colorPrimary }]}>›</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* TABS */}
        <View style={styles.tabsContainer}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && { borderBottomColor: phase.colorPrimary, borderBottomWidth: 2 }]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={[styles.tabText, activeTab === tab.id && { color: phase.colorPrimary, fontWeight: '700' }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TAB CONTENT */}
        <View style={styles.tabContent}>

          {/* ORUÇ */}
          {activeTab === 'oruç' && (
            <View>
              <InfoCard color={phase.colorPrimary}>
                <Text style={styles.infoCardLabel}>⏱ Önerilen Oruç Süresi</Text>
                <Text style={[styles.fastingHours, { color: phase.colorPrimary }]}>{phase.fastingHours}</Text>
                <Text style={styles.infoCardDesc}>{phase.fastingDescription}</Text>
              </InfoCard>

              <ExpandableCard
                color={phase.colorPrimary}
                title="⏱ Oruç Sürecinde Vücudunuz"
                subtitle="Her saatte neler oluyor?"
              >
                {CONTENT.fastingTimeline.milestones.map((m, i) => (
                  <View key={i} style={styles.timelineItem}>
                    <View style={[styles.timelineDot, { backgroundColor: phase.colorPrimary }]} />
                    <View style={styles.timelineContent}>
                      <Text style={[styles.timelineHour, { color: phase.colorPrimary }]}>{m.icon} {m.hour}</Text>
                      <Text style={styles.timelineTitle}>{m.title}</Text>
                      <Text style={styles.timelineText}>{m.text}</Text>
                    </View>
                  </View>
                ))}
              </ExpandableCard>

              <ExpandableCard
                color={phase.colorPrimary}
                title="🌿 Oruç Nasıl Tutulur?"
                subtitle="Orucu bozan şeyler ve açılış rehberi"
              >
                {CONTENT.howToFast.content.map((c, i) => (
                  <View key={i} style={styles.eduSection}>
                    <Text style={[styles.eduHeading, { color: phase.colorPrimary }]}>{c.heading}</Text>
                    <Text style={styles.eduText}>{c.text}</Text>
                  </View>
                ))}
              </ExpandableCard>
            </View>
          )}

          {/* BESLENME */}
          {activeTab === 'beslenme' && (
            <View>
              <InfoCard color={phase.colorPrimary}>
                <Text style={styles.infoCardLabel}>🥗 Bu Fazdaki Beslenme Tipi</Text>
                <Text style={[styles.nutritionType, { color: phase.colorPrimary }]}>{phase.nutritionType}</Text>
                <Text style={styles.infoCardDesc}>{phase.nutritionDescription}</Text>
              </InfoCard>

              <ExpandableCard
                color={phase.colorPrimary}
                title="🩸 İnsülin Direnci Nedir?"
                subtitle="Hormonal dengenin temeli"
              >
                {CONTENT.insulinResistance.content.map((c, i) => (
                  <View key={i} style={styles.eduSection}>
                    <Text style={[styles.eduHeading, { color: phase.colorPrimary }]}>{c.heading}</Text>
                    <Text style={styles.eduText}>{c.text}</Text>
                  </View>
                ))}
              </ExpandableCard>

              <ExpandableCard
                color={phase.colorPrimary}
                title="🔥 Şeker Yakıcı mı, Yağ Yakıcı mı?"
                subtitle="Metabolik esnekliği keşfedin"
              >
                {CONTENT.sugarVsFatBurner.content.map((c, i) => (
                  <View key={i} style={styles.eduSection}>
                    <Text style={[styles.eduHeading, { color: phase.colorPrimary }]}>{c.heading}</Text>
                    <Text style={styles.eduText}>{c.text}</Text>
                  </View>
                ))}
              </ExpandableCard>

              <ExpandableCard
                color={phase.colorPrimary}
                title="💫 Tüm Fazlar & Ruh Hali"
                subtitle="Her fazda hormonlar duyguları nasıl etkiler?"
              >
                {CONTENT.phaseEmotions.phases.map((p, i) => (
                  <View key={i} style={[styles.emotionPhaseCard, { borderLeftColor: p.color }]}>
                    <Text style={styles.emotionPhaseHeader}>{p.emoji} {p.name}</Text>
                    <Text style={[styles.emotionMood, { color: p.color }]}>{p.mood}</Text>
                    <Text style={styles.eduText}>{p.text}</Text>
                    <View style={styles.emotionTips}>
                      {p.tips.map((tip, j) => (
                        <View key={j} style={[styles.tipBadge, { backgroundColor: p.color + '22' }]}>
                          <Text style={[styles.tipBadgeText, { color: p.color }]}>{tip}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </ExpandableCard>
            </View>
          )}

          {/* HORMONLAR */}
          {activeTab === 'hormonlar' && (
            <View>
              <InfoCard color={phase.colorPrimary}>
                <Text style={styles.infoCardLabel}>🔬 Hormon Durumu</Text>
                <Text style={styles.infoCardDesc}>{phase.hormoneSummary}</Text>
              </InfoCard>

              {phase.hormones.map((h, i) => (
                <HormoneCard key={i} hormone={h} />
              ))}

              {/* Mood & emotions for current phase */}
              {(() => {
                const emotionData = CONTENT.phaseEmotions.phases.find(p => p.name === phase.name);
                if (!emotionData) return null;
                return (
                  <View style={[styles.emotionPhaseCard, { borderLeftColor: phase.colorPrimary, marginTop: 8 }]}>
                    <Text style={[styles.emotionPhaseHeader, { fontSize: 15 }]}>{emotionData.emoji} Ruh Hali & Duygular</Text>
                    <Text style={[styles.emotionMood, { color: phase.colorPrimary }]}>{emotionData.mood}</Text>
                    <Text style={styles.eduText}>{emotionData.text}</Text>
                    <View style={styles.emotionTips}>
                      {emotionData.tips.map((tip, j) => (
                        <View key={j} style={[styles.tipBadge, { backgroundColor: phase.colorPrimary + '22' }]}>
                          <Text style={[styles.tipBadgeText, { color: phase.colorPrimary }]}>{tip}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })()}
            </View>
          )}

          {/* GIDALAR */}
          {activeTab === 'gıdalar' && (
            <View>
              {/* Hormone-supporting foods by category */}
              <View style={[styles.supportFoodsHeader, { borderLeftColor: phase.colorPrimary }]}>
                <Text style={[styles.supportFoodsTitle, { color: phase.colorPrimary }]}>
                  🌿 {phase.hormoneSupportingFoods.hormone}
                </Text>
                <Text style={styles.supportFoodsSubtitle}>
                  Bu fazda hormonlarınızı destekleyen gıdalar
                </Text>
              </View>

              {phase.hormoneSupportingFoods.categories.map((cat, i) => (
                <View key={i} style={styles.foodCategoryCard}>
                  <View style={styles.foodCategoryHeader}>
                    <Text style={styles.foodCategoryEmoji}>{cat.emoji}</Text>
                    <Text style={[styles.foodCategoryName, { color: phase.colorPrimary }]}>{cat.name}</Text>
                  </View>
                  <View style={styles.foodCategoryItems}>
                    {cat.items.map((item, j) => (
                      <View key={j} style={[styles.foodItemBadge, { backgroundColor: phase.colorLight, borderColor: phase.colorPrimary + '44' }]}>
                        <Text style={[styles.foodItemBadgeText, { color: phase.colorPrimary }]}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}

              {/* General recommended foods */}
              <FoodSection
                title="✅ Önerilen Gıdalar"
                foods={phase.recommendedFoods}
                bgColor="#F0FAF0"
                borderColor="#81C784"
              />

              {/* Avoid foods */}
              <FoodSection
                title="❌ Kaçınılması Gerekenler"
                foods={phase.avoidFoods}
                bgColor="#FFF5F5"
                borderColor="#E57373"
              />
            </View>
          )}

          {/* EGZERSİZ */}
          {activeTab === 'egzersiz' && (
            <View>
              {(() => {
                const ex = EXERCISES[phase.id];
                if (!ex) return null;
                return (
                  <>
                    {/* Odak kartı */}
                    <View style={[styles.exFocusCard, { borderLeftColor: phase.colorPrimary }]}>
                      <Text style={[styles.exFocusTitle, { color: phase.colorPrimary }]}>
                        🎯 {ex.focus}
                      </Text>
                      <Text style={styles.exFocusDesc}>{ex.focusDesc}</Text>
                    </View>

                    {/* İpucu */}
                    <View style={[styles.exTipCard, { backgroundColor: phase.colorLight }]}>
                      <Text style={styles.exTipText}>{ex.tip}</Text>
                    </View>

                    {/* Önerilen egzersizler */}
                    <Text style={[styles.exSectionTitle, { color: phase.colorPrimary }]}>✅ Önerilen Egzersizler</Text>
                    {ex.recommended.map((item, i) => (
                      <View key={i} style={styles.exCard}>
                        <View style={styles.exCardTop}>
                          <Text style={styles.exEmoji}>{item.emoji}</Text>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.exName}>{item.name}</Text>
                            <View style={styles.exBadgeRow}>
                              <View style={[styles.exBadge, { backgroundColor: phase.colorLight }]}>
                                <Text style={[styles.exBadgeText, { color: phase.colorPrimary }]}>⏱ {item.duration}</Text>
                              </View>
                              <View style={[styles.exBadge, { backgroundColor: phase.colorLight }]}>
                                <Text style={[styles.exBadgeText, { color: phase.colorPrimary }]}>🔥 {item.intensity}</Text>
                              </View>
                            </View>
                          </View>
                        </View>
                        <Text style={styles.exBenefit}>{item.benefit}</Text>
                      </View>
                    ))}

                    {/* Kaçınılacaklar */}
                    <Text style={[styles.exSectionTitle, { color: '#C0392B', marginTop: 8 }]}>❌ Kaçınılacaklar</Text>
                    <View style={styles.exAvoidCard}>
                      {ex.avoid.map((item, i) => (
                        <View key={i} style={styles.exAvoidRow}>
                          <Text style={styles.exAvoidDot}>•</Text>
                          <Text style={styles.exAvoidText}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                );
              })()}
            </View>
          )}

        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB — Adet Başladı */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: phase.colorPrimary }]}
        onPress={() => { setNewCycleDate(new Date()); setNewCycleEndDate(new Date()); setNewCycleDateSelected(false); setNewCycleEndDateSelected(false); setNewCycleError(null); setNewCycleModalVisible(true); }}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>🩸</Text>
        <Text style={styles.fabLabel}>Adet Başladı</Text>
      </TouchableOpacity>

      {/* NEW CYCLE MODAL */}
      <Modal
        visible={newCycleModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNewCycleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>🩸 Adet Başladı</Text>
            <Text style={styles.modalDesc}>
              Başlangıç ve bitiş tarihini gir. Bitiş tarihini bilmiyorsan boş bırakabilirsin.
            </Text>

            {/* Başlangıç tarihi */}
            <Text style={styles.dateLabel}>Başlangıç tarihi</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => { setShowDatePicker(true); setShowEndDatePicker(false); }}
              activeOpacity={0.8}
            >
              <Text style={styles.dateButtonIcon}>📅</Text>
              <Text style={styles.dateButtonText}>
                {newCycleDateSelected
                  ? newCycleDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
                  : 'Tarih seçin'}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={newCycleDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setNewCycleDate(selectedDate);
                    setNewCycleDateSelected(true);
                    setNewCycleError(validateNewCycleDate(selectedDate));
                    if (newCycleEndDateSelected && selectedDate > newCycleEndDate) {
                      setNewCycleEndDateSelected(false);
                    }
                  }
                }}
                maximumDate={new Date()}
              />
            )}

            {/* Bitiş tarihi */}
            <Text style={[styles.dateLabel, { marginTop: 12 }]}>Bitiş tarihi <Text style={styles.dateLabelOptional}>(isteğe bağlı)</Text></Text>
            <TouchableOpacity
              style={[styles.dateButton, !newCycleEndDateSelected && { borderStyle: 'dashed' }]}
              onPress={() => { setShowEndDatePicker(true); setShowDatePicker(false); }}
              activeOpacity={0.8}
            >
              <Text style={styles.dateButtonIcon}>🗓️</Text>
              <Text style={[styles.dateButtonText, !newCycleEndDateSelected && { color: '#B08090' }]}>
                {newCycleEndDateSelected
                  ? newCycleEndDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
                  : 'Bitiş tarihi seç'}
              </Text>
            </TouchableOpacity>

            {showEndDatePicker && (
              <DateTimePicker
                value={newCycleEndDateSelected ? newCycleEndDate : (newCycleDateSelected ? newCycleDate : new Date())}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowEndDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setNewCycleEndDate(selectedDate);
                    setNewCycleEndDateSelected(true);
                  }
                }}
                minimumDate={newCycleDateSelected ? newCycleDate : undefined}
                maximumDate={new Date()}
              />
            )}

            {newCycleError && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {newCycleError}</Text>
              </View>
            )}

            {newCycleDateSelected && !newCycleError && (
              <View style={styles.cycleLengthPreview}>
                <Text style={styles.cycleLengthText}>
                  Döngü uzunluğu:{' '}
                  <Text style={{ fontWeight: '700', color: '#C4788A' }}>
                    {calculateCycleLength(periodStartDate, newCycleDate)} gün
                  </Text>
                  {newCycleEndDateSelected && (
                    <Text style={{ color: '#9B7090' }}>
                      {'  ·  '}Adet süresi:{' '}
                      <Text style={{ fontWeight: '700', color: '#C4788A' }}>
                        {Math.round((newCycleEndDate - newCycleDate) / (1000 * 60 * 60 * 24)) + 1} gün
                      </Text>
                    </Text>
                  )}
                </Text>
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => { setNewCycleModalVisible(false); setNewCycleDateSelected(false); setNewCycleEndDateSelected(false); setNewCycleError(null); }}
              >
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmBtn, (!newCycleDateSelected || !!newCycleError) && { backgroundColor: '#DDB8C4' }]}
                onPress={handleNewCycleConfirm}
                disabled={!newCycleDateSelected || !!newCycleError}
              >
                <Text style={styles.modalConfirmText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* GÜNLÜK GİRİŞ MODALI */}
      <Modal visible={logModalVisible} transparent animationType="slide" onRequestClose={() => setLogModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>✏️ Bugünü Kaydet</Text>
            <Text style={styles.modalDesc}>Oruç süren ve su tüketimini girerek günlük takibini yap.</Text>

            {/* Oruç sayacı */}
            <View style={styles.logSection}>
              <Text style={styles.logSectionLabel}>⏱ Oruç Süresi</Text>
              <Text style={[styles.logHint, { color: phase.colorPrimary }]}>
                Bu fazın hedefi: {phase.fastingHours}
              </Text>
              <View style={styles.logCounter}>
                <TouchableOpacity
                  style={[styles.logCounterBtn, { backgroundColor: phase.colorPrimary }]}
                  onPress={() => setLogFasting(h => Math.max(0, h - 1))}
                >
                  <Text style={styles.logCounterBtnText}>−</Text>
                </TouchableOpacity>
                <View style={styles.logCounterDisplay}>
                  <Text style={[styles.logCounterValue, { color: phase.colorPrimary }]}>{logFasting}</Text>
                  <Text style={styles.logCounterUnit}>saat</Text>
                </View>
                <TouchableOpacity
                  style={[styles.logCounterBtn, { backgroundColor: phase.colorPrimary }]}
                  onPress={() => setLogFasting(h => Math.min(24, h + 1))}
                >
                  <Text style={styles.logCounterBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Su sayacı */}
            <View style={styles.logSection}>
              <Text style={styles.logSectionLabel}>💧 Su Tüketimi</Text>
              <Text style={[styles.logHint, { color: phase.colorPrimary }]}>
                Hedef: günde 8 bardak (250ml)
              </Text>
              <View style={styles.logCounter}>
                <TouchableOpacity
                  style={[styles.logCounterBtn, { backgroundColor: phase.colorPrimary }]}
                  onPress={() => setLogWater(w => Math.max(0, w - 1))}
                >
                  <Text style={styles.logCounterBtnText}>−</Text>
                </TouchableOpacity>
                <View style={styles.logCounterDisplay}>
                  <Text style={[styles.logCounterValue, { color: phase.colorPrimary }]}>{logWater}</Text>
                  <Text style={styles.logCounterUnit}>bardak</Text>
                </View>
                <TouchableOpacity
                  style={[styles.logCounterBtn, { backgroundColor: phase.colorPrimary }]}
                  onPress={() => setLogWater(w => Math.min(16, w + 1))}
                >
                  <Text style={styles.logCounterBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Semptom seçimi */}
            <View style={styles.logSection}>
              <Text style={styles.logSectionLabel}>🩺 Bugün nasıl hissediyorsun?</Text>
              <Text style={[styles.logHint, { color: '#9B7090' }]}>Birden fazla seçebilirsin</Text>
              <View style={styles.symptomsGrid}>
                {SYMPTOMS.map(s => {
                  const selected = logSymptoms.includes(s.id);
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.symptomBtn, selected && { backgroundColor: phase.colorPrimary, borderColor: phase.colorPrimary }]}
                      onPress={() => setLogSymptoms(prev =>
                        prev.includes(s.id) ? prev.filter(x => x !== s.id) : [...prev, s.id]
                      )}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.symptomEmoji}>{s.emoji}</Text>
                      <Text style={[styles.symptomLabel, selected && { color: '#fff' }]}>{s.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setLogModalVisible(false)}>
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirmBtn, { backgroundColor: phase.colorPrimary }]} onPress={saveLog}>
                <Text style={styles.modalConfirmText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ── Reusable Components ── */

function InfoCard({ children, color }) {
  return (
    <View style={[styles.infoCard, { borderLeftColor: color }]}>
      {children}
    </View>
  );
}

function ExpandableCard({ title, subtitle, color, children }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={[styles.expandCard, { borderColor: color + '33' }]}>
      <TouchableOpacity
        style={styles.expandCardHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.8}
      >
        <View style={styles.expandCardTitles}>
          <Text style={[styles.expandCardTitle, { color }]}>{title}</Text>
          <Text style={styles.expandCardSubtitle}>{subtitle}</Text>
        </View>
        <Text style={[styles.expandChevron, { color }]}>{expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {expanded && <View style={styles.expandCardBody}>{children}</View>}
    </View>
  );
}

const HORMONE_STATUS_CONFIG = {
  rising:  { label: 'Yükseliyor ⬆️', color: '#4CAF50' },
  peak:    { label: 'Zirve 🔝',       color: '#FF9800' },
  falling: { label: 'Düşüyor ⬇️',    color: '#E57373' },
  low:     { label: 'Düşük —',        color: '#9E9E9E' },
};

function HormoneCard({ hormone }) {
  const config = HORMONE_STATUS_CONFIG[hormone.status] || HORMONE_STATUS_CONFIG.low;
  return (
    <View style={styles.hormoneCard}>
      <View style={styles.hormoneCardTop}>
        <Text style={styles.hormoneCardName}>{hormone.name}</Text>
        <View style={[styles.hormoneStatusBadge, { backgroundColor: config.color + '22', borderColor: config.color + '66' }]}>
          <Text style={[styles.hormoneStatusText, { color: config.color }]}>{config.label}</Text>
        </View>
      </View>
      <Text style={styles.hormoneCardDesc}>{hormone.desc}</Text>
    </View>
  );
}

function FoodSection({ title, foods, bgColor, borderColor }) {
  return (
    <View style={[styles.foodSection, { backgroundColor: bgColor, borderColor }]}>
      <Text style={styles.foodSectionTitle}>{title}</Text>
      {foods.map((food, i) => (
        <Text key={i} style={styles.foodItem}>{food}</Text>
      ))}
    </View>
  );
}

/* ── Styles ── */
const styles = StyleSheet.create({
  container: { flex: 1 },
  headerCard: { marginHorizontal: 16, marginBottom: 16, borderRadius: 24, paddingHorizontal: 22, paddingBottom: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  appNameSmall: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '600', marginBottom: 2 },
  dateText: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  headerButtons: { flexDirection: 'row', gap: 8 },
  headerBtns: { flexDirection: 'row', gap: 8 },
  headerBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, padding: 8 },
  headerBtnText: { fontSize: 16 },
  phaseHero: { alignItems: 'center', marginBottom: 20 },
  phaseEmoji: { fontSize: 52, marginBottom: 6 },
  phaseName: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  phaseDays: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3, marginBottom: 4 },
  progressBarFill: { height: 6, backgroundColor: '#FFFFFF', borderRadius: 3 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  progressLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)' },
  nextPhaseBadge: { alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
  nextPhaseText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  pillsGrid: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 4, marginTop: 4 },
  phasePill: { flex: 1, alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, paddingVertical: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, shadowRadius: 4, elevation: 2 },
  pillEmoji: { fontSize: 18, marginBottom: 4 },
  pillName: { fontSize: 11, fontWeight: '600', color: '#4A2040', textAlign: 'center' },
  tabsContainer: { flexDirection: 'row', marginHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F0D8DE', marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 13, color: '#9B7090', fontWeight: '500' },
  tabContent: { paddingHorizontal: 16 },

  infoCard: { backgroundColor: '#fff', borderRadius: 16, borderLeftWidth: 4, padding: 18, marginBottom: 12, shadowColor: '#C4788A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  infoCardLabel: { fontSize: 11, color: '#9B7090', fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  infoCardDesc: { fontSize: 14, color: '#6E5060', lineHeight: 21 },
  fastingHours: { fontSize: 32, fontWeight: '800', marginBottom: 8 },
  nutritionType: { fontSize: 20, fontWeight: '700', marginBottom: 8 },

  expandCard: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1.5, marginBottom: 12, overflow: 'hidden' },
  expandCardHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  expandCardTitles: { flex: 1 },
  expandCardTitle: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  expandCardSubtitle: { fontSize: 12, color: '#9B7090' },
  expandChevron: { fontSize: 12, fontWeight: '700', paddingLeft: 8 },
  expandCardBody: { paddingHorizontal: 16, paddingBottom: 16 },

  eduSection: { marginBottom: 14 },
  eduHeading: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  eduText: { fontSize: 13, color: '#6E5060', lineHeight: 20 },

  timelineItem: { flexDirection: 'row', marginBottom: 14 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4, marginRight: 12 },
  timelineContent: { flex: 1 },
  timelineHour: { fontSize: 13, fontWeight: '700', marginBottom: 2 },
  timelineTitle: { fontSize: 13, fontWeight: '600', color: '#4A2040', marginBottom: 2 },
  timelineText: { fontSize: 12, color: '#6E5060', lineHeight: 18 },

  emotionPhaseCard: { borderLeftWidth: 3, paddingLeft: 12, marginBottom: 16 },
  emotionPhaseHeader: { fontSize: 14, fontWeight: '700', color: '#4A2040', marginBottom: 2 },
  emotionMood: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  emotionTips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tipBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  tipBadgeText: { fontSize: 11, fontWeight: '600' },

  hormoneCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  hormoneCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  hormoneCardName: { fontSize: 15, fontWeight: '700', color: '#4A2040' },
  hormoneStatusBadge: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 4 },
  hormoneStatusText: { fontSize: 12, fontWeight: '700' },
  hormoneCardDesc: { fontSize: 13, color: '#6E5060', lineHeight: 19 },

  supportFoodsHeader: { borderLeftWidth: 4, paddingLeft: 14, marginBottom: 12, paddingVertical: 6 },
  supportFoodsTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  supportFoodsSubtitle: { fontSize: 12, color: '#9B7090' },

  foodCategoryCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 1 },
  foodCategoryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  foodCategoryEmoji: { fontSize: 20, marginRight: 8 },
  foodCategoryName: { fontSize: 14, fontWeight: '700' },
  foodCategoryItems: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  foodItemBadge: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 5 },
  foodItemBadgeText: { fontSize: 13, fontWeight: '500' },

  foodSection: { borderRadius: 16, borderWidth: 1.5, padding: 16, marginBottom: 12 },
  foodSectionTitle: { fontSize: 14, fontWeight: '700', color: '#4A2040', marginBottom: 10 },
  foodItem: { fontSize: 14, color: '#5A4050', paddingVertical: 4, lineHeight: 22 },

  dateLabel: { fontSize: 12, fontWeight: '700', color: '#9B7090', marginBottom: 6, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  dateLabelOptional: { fontSize: 11, fontWeight: '400', color: '#B08090', textTransform: 'none' },

  // FAB — Adet Başladı
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  fabIcon: { fontSize: 18, marginRight: 8 },
  fabLabel: { fontSize: 15, fontWeight: '800', color: '#fff', letterSpacing: 0.2 },

  // Modal
  // Daily log card
  dailyCard: {
    marginHorizontal: 16,
    marginBottom: 4,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderLeftWidth: 4,
    padding: 14,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  dailyCardRow: { flexDirection: 'row', alignItems: 'center' },
  dailyCardItem: { flex: 1, alignItems: 'center' },
  dailyCardEmoji: { fontSize: 20, marginBottom: 2 },
  dailyCardValue: { fontSize: 18, fontWeight: '800' },
  dailyCardLabel: { fontSize: 11, color: '#9B7090', marginTop: 1 },
  dailyCardDivider: { width: 1, height: 36, backgroundColor: '#FAE8EC', marginHorizontal: 12 },
  dailyCardEdit: { fontSize: 13, fontWeight: '600', marginLeft: 8 },
  dailyCardCta: { fontSize: 14, fontWeight: '700' },
  dailyCardSubtitle: { fontSize: 12, color: '#9B7090', marginTop: 2 },
  dailyCardHintRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 4, gap: 4 },
  dailyCardHintItem: { fontSize: 12, color: '#9B7090' },
  dailyCardHintDot: { fontSize: 12, color: '#DDB8C4' },
  dailyCardSymptomRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#FAE8EC' },
  dailyCardSymptomBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, gap: 4 },
  dailyCardSymptomEmoji: { fontSize: 13 },
  dailyCardSymptomLabel: { fontSize: 12, fontWeight: '600' },

  // Log modal
  logSection: { marginBottom: 20 },
  logSectionLabel: { fontSize: 14, fontWeight: '700', color: '#4A2040', marginBottom: 4 },
  logHint: { fontSize: 12, marginBottom: 10 },
  logCounter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  logCounterBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  logCounterBtnText: { fontSize: 22, color: '#fff', fontWeight: '700', lineHeight: 26 },
  logCounterDisplay: { alignItems: 'center', minWidth: 80 },
  logCounterValue: { fontSize: 40, fontWeight: '800', lineHeight: 46 },
  logCounterUnit: { fontSize: 12, color: '#9B7090' },
  symptomsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  symptomBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1.5, borderColor: '#E8D0D8', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: '#fff' },
  symptomEmoji: { fontSize: 15 },
  symptomLabel: { fontSize: 13, color: '#6E5060', fontWeight: '500' },

  // Exercise tab
  exFocusCard: {
    backgroundColor: '#fff',
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  exFocusTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  exFocusDesc: { fontSize: 13, color: '#6E5060', lineHeight: 20 },
  exTipCard: { borderRadius: 14, padding: 14, marginBottom: 16 },
  exTipText: { fontSize: 13, color: '#4A2040', lineHeight: 19 },
  exSectionTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5, marginBottom: 10 },
  exCard: {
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
  exCardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  exEmoji: { fontSize: 28, marginTop: 2 },
  exName: { fontSize: 15, fontWeight: '700', color: '#4A2040', marginBottom: 6 },
  exBadgeRow: { flexDirection: 'row', gap: 6 },
  exBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  exBadgeText: { fontSize: 11, fontWeight: '600' },
  exBenefit: { fontSize: 12, color: '#6E5060', lineHeight: 18 },
  exAvoidCard: {
    backgroundColor: '#FFF5F5',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  exAvoidRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  exAvoidDot: { fontSize: 14, color: '#C0392B', marginTop: 1 },
  exAvoidText: { flex: 1, fontSize: 13, color: '#6E5060', lineHeight: 19 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#4A2040', marginBottom: 8 },
  modalDesc: { fontSize: 14, color: '#9B7090', lineHeight: 20, marginBottom: 20 },
  dateButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDF0F3', borderRadius: 14, borderWidth: 1.5, borderColor: '#E8BCC8', paddingVertical: 14, paddingHorizontal: 18, marginBottom: 12 },
  dateButtonIcon: { fontSize: 20, marginRight: 10 },
  dateButtonText: { fontSize: 15, color: '#4A2040', fontWeight: '500' },
  cycleLengthPreview: { backgroundColor: '#FAE8EC', borderRadius: 12, padding: 12, marginBottom: 16 },
  cycleLengthText: { fontSize: 14, color: '#6E5060', textAlign: 'center' },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalCancelBtn: { flex: 1, borderRadius: 14, borderWidth: 1.5, borderColor: '#E8BCC8', paddingVertical: 14, alignItems: 'center' },
  modalCancelText: { fontSize: 15, color: '#9B7090', fontWeight: '600' },
  modalConfirmBtn: { flex: 1, borderRadius: 14, backgroundColor: '#C4788A', paddingVertical: 14, alignItems: 'center' },
  modalConfirmText: { fontSize: 15, color: '#fff', fontWeight: '700' },
});
