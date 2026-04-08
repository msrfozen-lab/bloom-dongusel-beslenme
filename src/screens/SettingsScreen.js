import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  Alert,
  Linking,
} from 'react-native';

const PRIVACY_URL = 'https://msrfozen-lab.github.io/bloom-privacy/';

const PRIVACY_TEXT = `Bloom uygulamasını kullandığınız için teşekkür ederiz. Gizliliğiniz bizim için önemlidir.

📱 Toplanan Veriler
Yalnızca sizin girdiğiniz bilgiler kullanılır: adınız, adet döngüsü başlangıç tarihleri, döngü uzunluğu, günlük oruç ve su kayıtları.

🔒 Verilerin Saklanması
Tüm veriler yalnızca cihazınızda saklanır. Hiçbir veri sunucularımıza veya üçüncü taraflara gönderilmez.

🌐 İnternet Bağlantısı
Uygulama yalnızca içerik güncellemelerini kontrol etmek için internete bağlanır. Bu istekte kişisel veri gönderilmez.

🔔 Bildirimler
Bildirimler yalnızca izninizle ve cihazınızda yerel olarak oluşturulur.

👤 Veri Paylaşımı
Kullanıcı verileri hiçbir üçüncü tarafla paylaşılmaz, satılmaz veya aktarılmaz.

🔞 Yaş Sınırı
Uygulama 17 yaş ve üzeri kullanıcılara yöneliktir.

📧 İletişim: bloom.uygulama@gmail.com`;
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function SettingsScreen({ userName, periodStartDate, cycleLength, onSave, onBack }) {
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(userName || '');
  const [date, setDate] = useState(new Date(periodStartDate));
  const [length, setLength] = useState(cycleLength || 28);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [privacyExpanded, setPrivacyExpanded] = useState(false);

  const formattedDate = date.toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  const hasChanges =
    name.trim() !== (userName || '') ||
    new Date(periodStartDate).toDateString() !== date.toDateString() ||
    cycleLength !== length;

  const handleSave = () => {
    onSave({ name: name.trim(), periodDate: date, cycleLength: length });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* Header */}
          <LinearGradient
            colors={['#C4788A', '#A55A6C']}
            style={[styles.header, { paddingTop: insets.top + 14 }]}
          >
            <TouchableOpacity onPress={onBack} style={styles.backBtn}>
              <Text style={styles.backText}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Ayarlar</Text>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, !hasChanges && styles.saveBtnDisabled]}
              disabled={!hasChanges}
            >
              <Text style={styles.saveBtnText}>Kaydet</Text>
            </TouchableOpacity>
          </LinearGradient>

          <View style={styles.content}>

            {/* Name */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>İSİM</Text>
              <View style={styles.card}>
                <Text style={styles.fieldLabel}>Sana nasıl seslenelim?</Text>
                <TextInput
                  style={styles.textInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="Adınız"
                  placeholderTextColor="#C4A0B0"
                  maxLength={30}
                  returnKeyType="done"
                />
              </View>
            </View>

            {/* Period Date */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SON ADET TARİHİ</Text>
              <View style={styles.card}>
                <Text style={styles.fieldLabel}>Son adetin ne zaman başladı?</Text>
                <TouchableOpacity
                  style={styles.dateBtn}
                  onPress={() => setShowDatePicker(true)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dateBtnIcon}>🗓</Text>
                  <Text style={styles.dateBtnText}>{formattedDate}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selected) => {
                      setShowDatePicker(Platform.OS === 'ios');
                      if (selected) setDate(selected);
                    }}
                    maximumDate={new Date()}
                  />
                )}
              </View>
            </View>

            {/* Cycle Length */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>DÖNGÜ UZUNLUĞU</Text>
              <View style={styles.card}>
                <Text style={styles.fieldLabel}>Ortalama döngün kaç gün?</Text>
                <View style={styles.counterRow}>
                  <TouchableOpacity
                    style={[styles.counterBtn, length <= 21 && styles.counterBtnDisabled]}
                    onPress={() => setLength(l => Math.max(21, l - 1))}
                    disabled={length <= 21}
                  >
                    <Text style={styles.counterBtnText}>−</Text>
                  </TouchableOpacity>

                  <View style={styles.counterDisplay}>
                    <Text style={styles.counterNumber}>{length}</Text>
                    <Text style={styles.counterUnit}>gün</Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.counterBtn, length >= 35 && styles.counterBtnDisabled]}
                    onPress={() => setLength(l => Math.min(35, l + 1))}
                    disabled={length >= 35}
                  >
                    <Text style={styles.counterBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.counterHint}>Normal aralık: 21–35 gün</Text>
              </View>
            </View>

            {/* Save button */}
            <TouchableOpacity
              style={[styles.primaryBtn, !hasChanges && styles.primaryBtnDisabled]}
              onPress={handleSave}
              disabled={!hasChanges}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Değişiklikleri Kaydet</Text>
            </TouchableOpacity>

            {/* Hakkında */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>HAKKINDA</Text>
              <View style={styles.card}>
                <TouchableOpacity
                  style={styles.privacyHeader}
                  onPress={() => setPrivacyExpanded(e => !e)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.privacyTitle}>🔒 Gizlilik Politikası</Text>
                  <Text style={styles.privacyChevron}>{privacyExpanded ? '▲' : '▼'}</Text>
                </TouchableOpacity>

                {privacyExpanded && (
                  <>
                    <Text style={styles.privacyText}>{PRIVACY_TEXT}</Text>
                    <TouchableOpacity
                      style={styles.privacyLink}
                      onPress={() => Linking.openURL(PRIVACY_URL)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.privacyLinkText}>Tam metni tarayıcıda görüntüle →</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>

            <View style={{ height: 32 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF0F3' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: { padding: 8, minWidth: 40 },
  backText: { fontSize: 28, color: '#fff', fontWeight: '300', lineHeight: 32 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  saveBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 7,
    minWidth: 70,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  content: { paddingHorizontal: 16, paddingTop: 20 },

  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C4788A',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  fieldLabel: {
    fontSize: 13,
    color: '#9B7090',
    marginBottom: 12,
  },

  textInput: {
    borderWidth: 1.5,
    borderColor: '#E8BCC8',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#4A2040',
    backgroundColor: '#FDF0F3',
  },

  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF0F3',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E8BCC8',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dateBtnIcon: { fontSize: 20, marginRight: 10 },
  dateBtnText: { fontSize: 16, color: '#4A2040', fontWeight: '500' },

  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 8,
  },
  counterBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#C4788A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  counterBtnDisabled: { backgroundColor: '#E8BCC8', shadowOpacity: 0.1, elevation: 1 },
  counterBtnText: { fontSize: 24, color: '#fff', fontWeight: '700', lineHeight: 28 },
  counterDisplay: { alignItems: 'center', minWidth: 70 },
  counterNumber: { fontSize: 44, fontWeight: '800', color: '#4A2040', lineHeight: 52 },
  counterUnit: { fontSize: 13, color: '#9B7090' },
  counterHint: { fontSize: 11, color: '#C4A0B0', textAlign: 'center', marginTop: 4 },

  primaryBtn: {
    backgroundColor: '#C4788A',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5,
  },
  primaryBtnDisabled: { backgroundColor: '#DDB8C4', shadowOpacity: 0.1, elevation: 1 },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },

  privacyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  privacyTitle: { fontSize: 15, fontWeight: '700', color: '#4A2040' },
  privacyChevron: { fontSize: 11, color: '#C4788A', fontWeight: '700' },
  privacyText: { fontSize: 13, color: '#6E5060', lineHeight: 22, marginTop: 16 },
  privacyLink: { marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#FAE8EC' },
  privacyLinkText: { fontSize: 13, color: '#C4788A', fontWeight: '600', textAlign: 'center' },
});
