export const EDUCATION = {
  insulinResistance: {
    id: 'insulinResistance',
    title: 'İnsülin Direnci Nedir?',
    emoji: '🩸',
    color: '#E8956D',
    summary: 'Hücrelerinizin insüline yanıt vermekte zorlandığı bir durum.',
    content: [
      {
        heading: 'Nasıl Oluşur?',
        text: 'Şeker ve rafine karbonhidrat tükettiğinizde kan şekeriniz yükselir. Pankreas insülin salgılar. Zamanla hücreler bu sinyale duyarsızlaşır — bu da insülin direncidir.',
      },
      {
        heading: 'Belirtileri',
        text: '• Yemekten sonra uyku hali\n• Tatlı krizleri\n• Karın bölgesinde yağlanma\n• Yorgunluk ve sis kafası\n• Adet düzensizlikleri',
      },
      {
        heading: 'Döngüyle İlişkisi',
        text: 'Luteal fazda insülin duyarlılığı azalır; bu dönemde şeker krizleri ve PMS daha şiddetli hissedilir. Foliküler fazda ise insülin duyarlılığı en yüksek seviyededir.',
      },
      {
        heading: 'Çözüm',
        text: 'Aralıklı oruç, düşük karbonhidratlı beslenme ve egzersiz insülin direncini tersine çevirebilir. Her öğünde protein ve sağlıklı yağ tüketmek kan şekerini dengeler.',
      },
    ],
  },

  sugarVsFatBurner: {
    id: 'sugarVsFatBurner',
    title: 'Şeker Yakıcı mı, Yağ Yakıcı mı?',
    emoji: '🔥',
    color: '#C27B8B',
    summary: 'Vücudunuz hangi yakıtla çalışıyor?',
    content: [
      {
        heading: 'Şeker Yakıcı Sistem',
        text: 'Karbonhidrat tükettiğinizde vücut enerji için önce glikozu kullanır. Bu sistemde:\n• Her 2–3 saatte bir acıkırsınız\n• Kan şekeri iner çıkar\n• Yağ depolanır, yakılmaz\n• Ruh hali dalgalanır',
      },
      {
        heading: 'Yağ Yakıcı (Ketojenik) Sistem',
        text: 'Karbonhidrat azaldığında karaciğer yağ asitlerini ketona çevirir. Bu sistemde:\n• Uzun süre tok kalırsınız\n• Enerji sabittir, dalgalanma yoktur\n• Yağ depolarından enerji üretilir\n• Beyin netliği artar',
      },
      {
        heading: 'Geçiş Nasıl Olur?',
        text: 'Oruç tutmaya başladığınızda ilk 12–16 saat glikojen (karaciğerdeki şeker deposu) tükenir. Bundan sonra vücut yağ yakımına geçer. Bu geçiş birkaç gün uyum sürecine yol açabilir.',
      },
      {
        heading: 'Döngüyle Uyum',
        text: 'Foliküler ve ovülasyon fazında vücut keto adaptasyonuna daha kolay girer. Luteal fazda ise vücut daha fazla karbonhidrat ister — bu normal bir hormonal tepkidir, kendinize karşı nazik olun.',
      },
    ],
  },

  fastingTimeline: {
    id: 'fastingTimeline',
    title: 'Orucun Vücuttaki Etkileri',
    emoji: '⏱',
    color: '#8B7BB5',
    summary: 'Oruç süre uzadıkça vücutta neler değişir?',
    milestones: [
      {
        hour: '1. Saat',
        icon: '🌅',
        title: 'Sindirim Tamamlanıyor',
        text: 'Son öğünün sindirilmesi devam eder. Kan şekeri henüz stabil.',
      },
      {
        hour: '4–6. Saat',
        icon: '🔄',
        title: 'Glikojen Kullanımı',
        text: 'Kan şekeri düşmeye başlar. Vücut karaciğer glikojenini kullanmaya başlar. Hafif açlık hissi başlayabilir.',
      },
      {
        hour: '12. Saat',
        icon: '✨',
        title: 'Metabolik Geçiş',
        text: 'Glikojen depoları azalır, vücut yağ yakımına geçiş yapar. İnsülin seviyeleri düşer. Büyüme hormonu yükselmeye başlar.',
      },
      {
        hour: '13–14. Saat',
        icon: '🧬',
        title: 'Otofaji Başlıyor',
        text: 'Vücut hasarlı hücreleri temizlemeye (otofaji) başlar. Bu "hücresel temizlik" yaşlanma karşıtı güçlü bir süreçtir.',
      },
      {
        hour: '16. Saat',
        icon: '🔥',
        title: 'Yağ Yakımı Zirvesi',
        text: 'Yağ asitleri ketona dönüşür. Beyin nörojenik büyüme faktörü (BDNF) üretir — odaklanma ve netlik artar. Kortizol düzenlenir.',
      },
      {
        hour: '24. Saat',
        icon: '🌿',
        title: 'Derin Yenilenme',
        text: 'Otofaji zirveye ulaşır. Bağışıklık hücreleri yenilenir. Büyüme hormonu %1300\'e kadar yükselebilir. Sadece deneyimli oruç tutucular için önerilir.',
      },
    ],
  },

  howToFast: {
    id: 'howToFast',
    title: 'Aralıklı Oruç Nasıl Tutulur?',
    emoji: '🌿',
    color: '#4CAF50',
    summary: 'Doğru başlangıç için bilmeniz gerekenler.',
    content: [
      {
        heading: '🚫 Orucu Bozan Şeyler',
        text: '• Şeker veya tatlandırıcı içeren içecekler\n• Süt veya krema (kahvede bile olsa)\n• Meyve suyu\n• Çiğneme sakızı\n• Kalori içeren her türlü gıda\n\n✅ İzin Verilenler: Su, sade siyah kahve, sade yeşil/siyah çay, elektrolit içecekleri (şekersiz)',
      },
      {
        heading: '🍽 Orucu Nasıl Açmalısınız?',
        text: 'Orucu büyük bir öğünle açmayın. Sindirim sistemini uyandırmak için:\n\n1. Önce 1–2 bardak ılık su için\n2. Kemik suyu veya sade et suyu ile başlayın\n3. 15 dk sonra protein ağırlıklı küçük bir öğün yiyin\n4. 30–45 dk sonra tam öğüne geçin\n\nBöylece kan şekerinin ani yükselmesini önlersiniz.',
      },
      {
        heading: '📅 Öğün Penceresi',
        text: 'Yeme pencerenizi tutarlı saatlerde tutun. Örneğin 12:00–20:00 arası yemek, 20:00–12:00 oruç. Hafta içi aynı saatler sirkadiyen ritminizi güçlendirir.',
      },
      {
        heading: '⚠️ Dikkat Edilecekler',
        text: '• Menstrüasyon ve luteal fazda oruç süresini kısaltın\n• Stresli veya uyku yoksunluğu olan günlerde esneyin\n• Egzersiz öncesinde öğün pencerenizdeyseniz hafif bir şeyler yiyin\n• Baş dönmesi veya aşırı yorgunlukta orucu kırın',
      },
    ],
  },

  phaseEmotions: {
    id: 'phaseEmotions',
    title: 'Fazlar & Ruh Hali',
    emoji: '💫',
    color: '#E8956D',
    summary: 'Her fazda hormonal değişimler duygu dünyasını nasıl etkiler?',
    phases: [
      {
        name: 'Menstrüasyon',
        emoji: '🌑',
        color: '#C27B8B',
        mood: 'İçe dönük · Sakin · Sezgisel',
        text: 'Östrojen ve progesteron en düşük seviyede. Vücut dinlenmeye ihtiyaç duyar. Bu dönemde yalnız kalmak, derin düşünmek ve eski alışkanlıkları gözden geçirmek doğal gelir. Kendinize nazik olun.',
        tips: ['Zorlu kararlar almaktan kaçının', 'Dinlendirici aktiviteler seçin', 'Kendinize izin verin'],
      },
      {
        name: 'Foliküler',
        emoji: '🌒',
        color: '#E8956D',
        mood: 'Enerjik · İyimser · Yaratıcı',
        text: 'Östrojen yükselir, serotonin artar. Yeni projeler başlatmak, sosyalleşmek ve egzersiz yapmak için en iyi dönem. Beyin yeni şeyler öğrenmeye daha açık.',
        tips: ['Yeni alışkanlıklar başlatın', 'Zorlu projelere girişin', 'Sosyal aktiviteler planlayın'],
      },
      {
        name: 'Ovülasyon',
        emoji: '🌕',
        color: '#F0C060',
        mood: 'Karizmatik · Sosyal · Güvenli',
        text: 'Östrojen zirvede, testosteron de yükselir. İletişim ve ikna yeteneği en güçlü bu dönemde. Sunum yapmak, müzakere etmek ve sosyalleşmek için ideal zaman.',
        tips: ['Önemli görüşmeleri bu döneme planlayın', 'Kendinizi ifade edin', 'Sosyal bağları güçlendirin'],
      },
      {
        name: 'Luteal',
        emoji: '🌗',
        color: '#8B7BB5',
        mood: 'Detaylı · Analitik · Duygusal',
        text: 'Progesteron yükselir. Vücut gebeliğe hazırlanır. Gerçekleşmeyince hormonlar düşerek PMS\'e yol açar. Detaylara dikkat artar ama duygusallık da artar. Bu dönemde sınır koyma ve "hayır" deme daha kolaydır.',
        tips: ['Tamamlanmamış işleri bitirin', 'Şeker ve kafein azaltın', 'Magnezyum alın'],
      },
    ],
  },
};
