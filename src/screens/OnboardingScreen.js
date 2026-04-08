import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';

const TOTAL_STEPS = 5;

export default function OnboardingScreen({ onComplete }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [periodDate, setPeriodDate] = useState(new Date());
  const [periodDateSelected, setPeriodDateSelected] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [cycleLength, setCycleLength] = useState(28);
  const [unknownCycle, setUnknownCycle] = useState(false);

  const goNext = () => setStep(s => s + 1);
  const goBack = () => setStep(s => s - 1);

  const handleFinish = () => {
    onComplete({
      name: name.trim() || 'Canım',
      periodDate,
      cycleLength: unknownCycle ? 28 : cycleLength,
    });
  };

  const formattedDate = periodDate.toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FDF0F3" translucent={false} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Progress bar — hidden on step 1 and 5 */}
        {step > 1 && step < 5 && (
          <View style={styles.progressContainer}>
            <TouchableOpacity onPress={goBack} style={styles.backBtn}>
              <Text style={styles.backBtnText}>‹</Text>
            </TouchableOpacity>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${((step - 1) / (TOTAL_STEPS - 2)) * 100}%` }]} />
            </View>
            <Text style={styles.stepLabel}>{step - 1}/{TOTAL_STEPS - 2}</Text>
          </View>
        )}

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ── STEP 1: Welcome ── */}
          {step === 1 && (
            <View style={styles.stepContainer}>
              <LinearGradient
                colors={['#C4788A', '#A55A6C']}
                style={styles.welcomeGradient}
              >
                <Text style={styles.welcomeEmoji}>🌸</Text>
                <Text style={styles.welcomeTitle}>Döngüsel{'\n'}Beslenme</Text>
                <Text style={styles.welcomeTagline}>
                  Bedenini dinle,{'\n'}döngünle yaşa
                </Text>
              </LinearGradient>

              <View style={styles.welcomeBody}>
                <FeatureRow emoji="🌙" text="Menstrual fazınızı anlık takip edin" />
                <FeatureRow emoji="🥗" text="Faza özel beslenme ve oruç önerileri" />
                <FeatureRow emoji="🔬" text="Hormonlarınızı destekleyen gıdalar" />
                <FeatureRow emoji="📅" text="Döngü geçmişi ve tahminler" />
              </View>

              <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                <Text style={styles.primaryBtnText}>Başlayalım ✨</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── STEP 2: Name ── */}
          {step === 2 && (
            <View style={styles.stepContainer}>
              <View style={styles.stepHeader}>
                <Text style={styles.stepEmoji}>👋</Text>
                <Text style={styles.stepTitle}>Sana nasıl seslenelim?</Text>
                <Text style={styles.stepDesc}>
                  Uygulama sizi adınızla karşılasın. İsterseniz geçebilirsiniz.
                </Text>
              </View>

              <TextInput
                style={styles.textInput}
                placeholder="Adınız"
                placeholderTextColor="#C4A0B0"
                value={name}
                onChangeText={setName}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={goNext}
                maxLength={30}
              />

              <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                <Text style={styles.primaryBtnText}>Devam Et →</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={goNext} style={styles.skipBtn}>
                <Text style={styles.skipBtnText}>Şimdilik geç</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── STEP 3: Period Date ── */}
          {step === 3 && (
            <View style={styles.stepContainer}>
              <View style={styles.stepHeader}>
                <Text style={styles.stepEmoji}>📅</Text>
                <Text style={styles.stepTitle}>Son adetin ne zaman başladı?</Text>
                <Text style={styles.stepDesc}>
                  Bu bilgiyle hangi fazda olduğunuzu hesaplayacağız.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.datePickerBtn}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.datePickerIcon}>🗓</Text>
                <Text style={[styles.datePickerText, periodDateSelected && { color: '#4A2040' }]}>
                  {periodDateSelected ? formattedDate : 'Tarih seçin'}
                </Text>
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={periodDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selected) => {
                    setShowDatePicker(Platform.OS === 'ios');
                    if (selected) {
                      setPeriodDate(selected);
                      setPeriodDateSelected(true);
                    }
                  }}
                  maximumDate={new Date()}
                />
              )}

              <TouchableOpacity
                style={[styles.primaryBtn, !periodDateSelected && styles.primaryBtnDisabled]}
                onPress={goNext}
                disabled={!periodDateSelected}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Devam Et →</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── STEP 4: Cycle Length ── */}
          {step === 4 && (
            <View style={styles.stepContainer}>
              <View style={styles.stepHeader}>
                <Text style={styles.stepEmoji}>🔄</Text>
                <Text style={styles.stepTitle}>Döngün kaç gün sürer?</Text>
                <Text style={styles.stepDesc}>
                  Ortalama adet döngünüzün uzunluğu. Bir adetten diğerine kadar geçen gün sayısı.
                </Text>
              </View>

              {!unknownCycle ? (
                <View style={styles.counterRow}>
                  <TouchableOpacity
                    style={[styles.counterBtn, cycleLength <= 21 && styles.counterBtnDisabled]}
                    onPress={() => setCycleLength(l => Math.max(21, l - 1))}
                    disabled={cycleLength <= 21}
                  >
                    <Text style={styles.counterBtnText}>−</Text>
                  </TouchableOpacity>

                  <View style={styles.counterDisplay}>
                    <Text style={styles.counterNumber}>{cycleLength}</Text>
                    <Text style={styles.counterUnit}>gün</Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.counterBtn, cycleLength >= 35 && styles.counterBtnDisabled]}
                    onPress={() => setCycleLength(l => Math.min(35, l + 1))}
                    disabled={cycleLength >= 35}
                  >
                    <Text style={styles.counterBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.unknownBox}>
                  <Text style={styles.unknownText}>28 gün varsayılan olarak kullanılacak.</Text>
                  <Text style={styles.unknownSub}>İleride döngü geçmişinizden otomatik hesaplanır.</Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.unknownToggle, unknownCycle && styles.unknownToggleActive]}
                onPress={() => setUnknownCycle(u => !u)}
              >
                <Text style={[styles.unknownToggleText, unknownCycle && { color: '#C4788A' }]}>
                  {unknownCycle ? '✓ Bilmiyorum seçili' : 'Bilmiyorum (28 gün kullan)'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                <Text style={styles.primaryBtnText}>Devam Et →</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── STEP 5: Ready ── */}
          {step === 5 && (
            <View style={styles.stepContainer}>
              <LinearGradient
                colors={['#C4788A', '#A55A6C']}
                style={styles.readyGradient}
              >
                <Text style={styles.readyEmoji}>🌺</Text>
                <Text style={styles.readyTitle}>
                  Hazırsın{name.trim() ? `, ${name.trim()}` : ''}!
                </Text>
                <Text style={styles.readySubtitle}>Her şey ayarlandı.</Text>
              </LinearGradient>

              <View style={styles.summaryCard}>
                <SummaryRow
                  label="Son adet başlangıcı"
                  value={formattedDate}
                />
                <SummaryRow
                  label="Döngü uzunluğu"
                  value={unknownCycle ? '28 gün (varsayılan)' : `${cycleLength} gün`}
                />
                <SummaryRow
                  label="Beslenme yöntemi"
                  value="Döngüsel Oruç & Beslenme"
                />
              </View>

              <Text style={styles.readyNote}>
                Verileriniz yalnızca cihazınızda saklanır. İstediğiniz zaman güncelleyebilirsiniz.
              </Text>

              <TouchableOpacity style={styles.primaryBtn} onPress={handleFinish} activeOpacity={0.85}>
                <Text style={styles.primaryBtnText}>Uygulamaya Geç 🌸</Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FeatureRow({ emoji, text }) {
  return (
    <View style={styles.featureRow}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

function SummaryRow({ label, value }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF0F3' },
  scroll: { flexGrow: 1, paddingBottom: 32 },

  // Progress
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  backBtn: { padding: 4 },
  backBtnText: { fontSize: 26, color: '#C4788A', fontWeight: '300', lineHeight: 30 },
  progressBarBg: { flex: 1, height: 4, backgroundColor: '#F0D0D8', borderRadius: 2 },
  progressBarFill: { height: 4, backgroundColor: '#C4788A', borderRadius: 2 },
  stepLabel: { fontSize: 12, color: '#C4788A', fontWeight: '600', width: 28, textAlign: 'right' },

  // Steps
  stepContainer: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },

  // Welcome
  welcomeGradient: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  welcomeEmoji: { fontSize: 56, marginBottom: 12 },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 10,
  },
  welcomeTagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 22,
  },
  welcomeBody: { marginBottom: 28 },
  featureRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  featureEmoji: { fontSize: 20, width: 32 },
  featureText: { fontSize: 14, color: '#5A3A4A', lineHeight: 20, flex: 1 },

  // Step header
  stepHeader: { alignItems: 'center', paddingTop: 32, paddingBottom: 28 },
  stepEmoji: { fontSize: 48, marginBottom: 14 },
  stepTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#4A2040',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 30,
  },
  stepDesc: {
    fontSize: 14,
    color: '#9B7090',
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 8,
  },

  // Name input
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E8BCC8',
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 18,
    color: '#4A2040',
    marginBottom: 20,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  // Date picker
  datePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E8BCC8',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  datePickerIcon: { fontSize: 22, marginRight: 12 },
  datePickerText: { fontSize: 16, color: '#C4A0B0', fontWeight: '500' },

  // Cycle counter
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 20,
  },
  counterBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#C4788A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  counterBtnDisabled: { backgroundColor: '#E8BCC8', shadowOpacity: 0.1, elevation: 1 },
  counterBtnText: { fontSize: 26, color: '#fff', fontWeight: '700', lineHeight: 30 },
  counterDisplay: { alignItems: 'center', minWidth: 80 },
  counterNumber: { fontSize: 52, fontWeight: '800', color: '#4A2040', lineHeight: 60 },
  counterUnit: { fontSize: 14, color: '#9B7090', marginTop: -4 },

  unknownBox: {
    backgroundColor: '#FAE8EC',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  unknownText: { fontSize: 15, fontWeight: '600', color: '#4A2040', marginBottom: 4 },
  unknownSub: { fontSize: 12, color: '#9B7090', textAlign: 'center' },

  unknownToggle: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E8BCC8',
    marginBottom: 20,
  },
  unknownToggleActive: { borderColor: '#C4788A', backgroundColor: '#FDF0F3' },
  unknownToggleText: { fontSize: 13, color: '#9B7090', fontWeight: '600' },

  // Ready
  readyGradient: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  readyEmoji: { fontSize: 52, marginBottom: 12 },
  readyTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 6,
  },
  readySubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.85)' },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FAE8EC',
  },
  summaryLabel: { fontSize: 13, color: '#9B7090' },
  summaryValue: { fontSize: 13, fontWeight: '700', color: '#4A2040', flex: 1, textAlign: 'right' },
  readyNote: {
    fontSize: 11,
    color: '#C4A0B0',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 20,
    paddingHorizontal: 8,
  },

  // Shared buttons
  primaryBtn: {
    backgroundColor: '#C4788A',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  primaryBtnDisabled: {
    backgroundColor: '#DDB8C4',
    shadowOpacity: 0.1,
    elevation: 1,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  skipBtn: { alignSelf: 'center', paddingVertical: 8 },
  skipBtnText: { fontSize: 13, color: '#B08090' },
});
