import React, { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View, ActivityIndicator, StyleSheet, Modal, Text, TouchableOpacity,
  ScrollView, StatusBar,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import CyclesScreen from './src/screens/CyclesScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { scheduleAllNotifications } from './src/utils/notifications';
import { calculateCycleLength } from './src/utils/cycleUtils';
import { fetchRemoteContent } from './src/utils/remoteContent';

const KEY_CYCLES = '@dongusel_cycles';    // [{startDate, length}]
const KEY_NAME   = '@dongusel_name';      // string
const KEY_DONE   = '@dongusel_onboarding_done'; // '1'
const KEY_NOTIFS = '@dongusel_notifications_enabled';

const scheduleIfEnabled = async (periodStartDate, cycleLength) => {
  const val = await AsyncStorage.getItem(KEY_NOTIFS);
  // default: enabled (val === null means never set → treat as enabled)
  if (val === '0') return;
  scheduleAllNotifications(periodStartDate, cycleLength);
};

const toDateKey = (iso) => {
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const cleanCycles = (arr) =>
  arr
    .slice()
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    .filter((c, i, a) => i === 0 || toDateKey(c.startDate) !== toDateKey(a[i - 1].startDate));

function NotificationModal({ modal, onClose }) {
  if (!modal) return null;
  return (
    <Modal visible animationType="fade" transparent onRequestClose={onClose}>
      <StatusBar barStyle="light-content" />
      <View style={modalStyles.overlay}>
        <View style={modalStyles.sheet}>
          <View style={modalStyles.handle} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={modalStyles.title}>{modal.title}</Text>
            <Text style={modalStyles.body}>{modal.text}</Text>
          </ScrollView>
          <TouchableOpacity style={modalStyles.closeBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={modalStyles.closeBtnText}>Tamam</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(74,32,64,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FDF0F3',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 36,
    maxHeight: '80%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DDB8C4',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#4A2040',
    marginBottom: 16,
    lineHeight: 28,
  },
  body: {
    fontSize: 15,
    color: '#6E5060',
    lineHeight: 26,
    marginBottom: 24,
  },
  closeBtn: {
    backgroundColor: '#C4788A',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
    shadowColor: '#C4788A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  closeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default function App() {
  const [cycles, setCycles]           = useState([]);
  const [userName, setUserName]       = useState('');
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [loading, setLoading]         = useState(true);
  const [screen, setScreen]           = useState('home');
  const [remoteContent, setRemoteContent] = useState(null);
  const [notifModal, setNotifModal]   = useState(null);
  const notifListener = useRef(null);

  useEffect(() => {
    notifListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      if (data?.detailTitle && data?.detailText) {
        setNotifModal({ title: data.detailTitle, text: data.detailText });
      }
    });
    return () => notifListener.current?.remove();
  }, []);

  useEffect(() => {
    fetchRemoteContent().then(data => { if (data) setRemoteContent(data); });

    Promise.all([
      AsyncStorage.getItem(KEY_CYCLES),
      AsyncStorage.getItem(KEY_NAME),
      AsyncStorage.getItem(KEY_DONE),
    ]).then(([cyclesVal, nameVal, doneVal]) => {
      if (cyclesVal) {
        try {
          let parsed = cleanCycles(JSON.parse(cyclesVal));
          AsyncStorage.setItem(KEY_CYCLES, JSON.stringify(parsed));
          setCycles(parsed);
        } catch {
          AsyncStorage.removeItem(KEY_CYCLES);
        }
      }
      if (nameVal) setUserName(nameVal);
      if (doneVal === '1') setOnboardingDone(true);
      setLoading(false);
    });
  }, []);

  const saveCycles = async (newCycles) => {
    const cleaned = cleanCycles(newCycles);
    await AsyncStorage.setItem(KEY_CYCLES, JSON.stringify(cleaned));
    setCycles(cleaned);
  };

  // Called when onboarding finishes — receives { name, periodDate, cycleLength }
  const handleOnboardingComplete = async ({ name, periodDate, cycleLength, endDate }) => {
    const newCycles = [{ startDate: periodDate.toISOString(), length: cycleLength, ...(endDate ? { endDate: new Date(endDate).toISOString() } : {}) }];
    await Promise.all([
      AsyncStorage.setItem(KEY_NAME, name),
      AsyncStorage.setItem(KEY_DONE, '1'),
      AsyncStorage.setItem(KEY_CYCLES, JSON.stringify(cleanCycles(newCycles))),
    ]);
    setUserName(name);
    setCycles(cleanCycles(newCycles));
    setOnboardingDone(true);
    scheduleIfEnabled(periodDate, cycleLength);
  };

  const handleAddCycle = async (newPeriodDate, endDate = null) => {
    const newEntry = { startDate: new Date(newPeriodDate).toISOString(), length: 28, ...(endDate ? { endDate: new Date(endDate).toISOString() } : {}) };
    const merged = cleanCycles([...cycles, newEntry]);
    const withLengths = merged.map((c, i) => {
      if (i < merged.length - 1) {
        return { ...c, length: calculateCycleLength(c.startDate, merged[i + 1].startDate) };
      }
      const existing = cycles.find(ec => toDateKey(ec.startDate) === toDateKey(c.startDate));
      return { ...c, length: existing?.length || 28 };
    });
    await saveCycles(withLengths);
    const latest = withLengths[withLengths.length - 1];
    scheduleIfEnabled(new Date(latest.startDate), latest.length || 28);
  };

  const handleDeleteCycle = async (startDate) => {
    const filtered = cycles.filter(c => toDateKey(c.startDate) !== toDateKey(startDate));
    const withLengths = filtered.map((c, i) => {
      if (i < filtered.length - 1) {
        return { ...c, length: calculateCycleLength(c.startDate, filtered[i + 1].startDate) };
      }
      return c;
    });
    await saveCycles(withLengths);
    if (withLengths.length > 0) {
      const latest = withLengths[withLengths.length - 1];
      scheduleIfEnabled(new Date(latest.startDate), latest.length || 28);
    }
  };

  const handleSaveSettings = async ({ name, periodDate, cycleLength }) => {
    const updated = cycles.map((c, i) => {
      if (i === cycles.length - 1) {
        return { ...c, startDate: new Date(periodDate).toISOString(), length: cycleLength };
      }
      return c;
    });
    const withLengths = updated.map((c, i) => {
      if (i < updated.length - 1) {
        return { ...c, length: calculateCycleLength(c.startDate, updated[i + 1].startDate) };
      }
      return c;
    });
    await Promise.all([
      AsyncStorage.setItem(KEY_NAME, name),
      AsyncStorage.setItem(KEY_CYCLES, JSON.stringify(cleanCycles(withLengths))),
    ]);
    setUserName(name);
    setCycles(cleanCycles(withLengths));
    setScreen('home');
    const latest = withLengths[withLengths.length - 1];
    scheduleIfEnabled(new Date(latest.startDate), latest.length || 28);
  };


  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#C27B8B" />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!onboardingDone) {
    return (
      <SafeAreaProvider>
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </SafeAreaProvider>
    );
  }

  if (cycles.length === 0) {
    return (
      <SafeAreaProvider>
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </SafeAreaProvider>
    );
  }

  const latestCycle = cycles[cycles.length - 1];
  const periodStart = new Date(latestCycle.startDate);
  const cycleLength = latestCycle.length || 28;

  if (screen === 'cycles') {
    return (
      <SafeAreaProvider>
        <CyclesScreen
          cycles={cycles}
          onAddCycle={handleAddCycle}
          onDeleteCycle={handleDeleteCycle}
          onBack={() => setScreen('home')}
        />
        <NotificationModal modal={notifModal} onClose={() => setNotifModal(null)} />
      </SafeAreaProvider>
    );
  }

  if (screen === 'settings') {
    return (
      <SafeAreaProvider>
        <SettingsScreen
          userName={userName}
          periodStartDate={periodStart}
          cycleLength={cycleLength}
          onSave={handleSaveSettings}
          onBack={() => setScreen('home')}
        />
        <NotificationModal modal={notifModal} onClose={() => setNotifModal(null)} />
      </SafeAreaProvider>
    );
  }


  return (
    <SafeAreaProvider>
      <HomeScreen
        periodStartDate={periodStart}
        cycleLength={cycleLength}
        userName={userName}
        onNewCycle={handleAddCycle}
        onOpenCycles={() => setScreen('cycles')}
        onOpenSettings={() => setScreen('settings')}
        remoteContent={remoteContent}
      />
      <NotificationModal modal={notifModal} onClose={() => setNotifModal(null)} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FDF5F5' },
});
