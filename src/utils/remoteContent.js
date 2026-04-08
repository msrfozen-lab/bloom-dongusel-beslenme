import AsyncStorage from '@react-native-async-storage/async-storage';

const CONTENT_URL = 'https://raw.githubusercontent.com/msrfozen-lab/bloom-privacy/main/content.json';
const KEY_CONTENT  = '@dongusel_remote_content';
const KEY_VERSION  = '@dongusel_remote_version';

/**
 * Uygulama açılışında çağrılır.
 * - Remote JSON'ı çeker, version değiştiyse cache'i günceller.
 * - Hata veya offline durumda cache'den döner.
 * - Cache de yoksa null döner → local fallback kullanılır.
 */
export async function fetchRemoteContent() {
  try {
    const response = await fetch(CONTENT_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);

    const data = await response.json();

    const cachedVersion = await AsyncStorage.getItem(KEY_VERSION);
    if (String(data.version) !== cachedVersion) {
      await AsyncStorage.setItem(KEY_CONTENT, JSON.stringify(data));
      await AsyncStorage.setItem(KEY_VERSION, String(data.version));
    }

    return data;
  } catch {
    // Offline veya hata — cache'den dön
    const cached = await AsyncStorage.getItem(KEY_CONTENT);
    return cached ? JSON.parse(cached) : null;
  }
}
