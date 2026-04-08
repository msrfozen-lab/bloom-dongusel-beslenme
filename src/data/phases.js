export const PHASES = {
  menstruation: {
    id: 'menstruation',
    name: 'Menstrüasyon',
    emoji: '🌑',
    days: '1–5. Günler',
    colorPrimary: '#C4788A',
    colorLight: '#FAE8EC',
    colorGradient: ['#C4788A', '#A55A6C'],
    fastingHours: '13–15 saat',
    fastingDescription:
      'Vücudun dinlenme ve temizlenme zamanı. Hafif oruç hormonların sıfırlanmasına yardımcı olur.',
    nutritionType: 'Hormon Destekleyici Beslenme',
    nutritionDescription:
      'Demir ve B vitamini açısından zengin gıdalar tüketin. Şeker ve işlenmiş gıdalardan uzak durun.',
    hormones: [
      { name: 'Östrojen', status: 'falling', desc: 'Döngünün en düşük noktasına iniyor. Enerji ve ruh hali bundan etkilenir.' },
      { name: 'Progesteron', status: 'falling', desc: 'Hızla düşüyor; bu düşüş adet kanamasını tetikler.' },
      { name: 'FSH', status: 'rising', desc: 'Folikül uyarıcı hormon hafifçe yükselmeye başlar; yeni döngüyü hazırlar.' },
      { name: 'LH', status: 'low', desc: 'Henüz düşük seviyede, ovülasyon için henüz erken.' },
    ],
    hormoneSummary: 'Östrojen ve progesteron en düşük seviyede. FSH yükselmeye başlayarak yeni döngüyü hazırlar.',
    recommendedFoods: [
      '🥬 Ispanak, pazı (magnezyum)',
      '🍫 Bitter çikolata (%70+)',
      '🌿 Nane, zencefil çayı',
      '🫘 Barbunya, fasulye (protein)',
      '🍵 Papatya, ıhlamur çayı',
      '🥚 Haşlanmış yumurta',
      '🍋 Limon suyu (anti-inflamatuar)',
    ],
    avoidFoods: [
      '🚫 Şeker ve tatlılar',
      '🚫 İşlenmiş gıdalar',
      '🚫 Alkol',
      '🚫 Kafein (aşırı)',
      '🚫 Glüten (hassasiyete göre)',
    ],
    hormoneSupportingFoods: {
      hormone: 'Demir & Progesteron Desteği',
      categories: [
        {
          name: 'Kök Sebzeler',
          emoji: '🥕',
          items: ['Pancar', 'Havuç', 'Turp'],
        },
        {
          name: 'Meyveler',
          emoji: '🍒',
          items: ['Kızılcık', 'Böğürtlen', 'Kiraz'],
        },
        {
          name: 'Protein Kaynakları',
          emoji: '🥩',
          items: ['Kırmızı et', 'Mercimek', 'Nohut'],
        },
        {
          name: 'Sağlıklı Yağlar',
          emoji: '🫒',
          items: ['Zeytinyağı', 'Avokado', 'Hindistancevizi yağı'],
        },
        {
          name: 'Tohumlar & Kuruyemişler',
          emoji: '🌰',
          items: ['Kabak çekirdeği', 'Keten tohumu', 'Ceviz'],
        },
      ],
    },
  },

  follicular: {
    id: 'follicular',
    name: 'Foliküler',
    emoji: '🌒',
    days: '6–13. Günler',
    colorPrimary: '#E8956D',
    colorLight: '#FDF0EB',
    colorGradient: ['#E8956D', '#C4704A'],
    fastingHours: '13–15 saat',
    fastingDescription:
      'Östrojen yükselirken metabolizma hızlanır. Oruç penceresi genişletilebilir, enerji yüksektir.',
    nutritionType: 'Hormon Destekleyici & Hafif Keto',
    nutritionDescription:
      'Fermente gıdalar ve fito-östrojenler foliküler gelişimi destekler. Hafif karbonhidrat alabilirsiniz.',
    hormones: [
      { name: 'Östrojen', status: 'rising', desc: 'Giderek yükseliyor; enerji, odak ve iyi hissetme duygusu artıyor.' },
      { name: 'FSH', status: 'rising', desc: 'Folikülleri olgunlaştırmak için yükseliyor; ovülasyona hazırlık başlıyor.' },
      { name: 'Progesteron', status: 'low', desc: 'Düşük seviyede; vücut henüz luteal faza hazır değil.' },
      { name: 'LH', status: 'low', desc: 'Henüz düşük, ovülasyon yaklaştıkça ani artış yapacak.' },
    ],
    hormoneSummary: 'Östrojen ve FSH yükseliyor. Enerji, yaratıcılık ve motivasyon tırmanışta.',
    recommendedFoods: [
      '🥗 Fermente gıdalar (yoğurt, kefir)',
      '🥦 Brokoli, lahana (B vitamini)',
      '🫛 Bezelye, fasulye',
      '🫐 Yaban mersini (antioksidan)',
      '🥒 Salatalık, kereviz',
      '🌿 Yeşil çay',
      '🍋 Turunçgiller (C vitamini)',
    ],
    avoidFoods: [
      '🚫 Rafine şeker',
      '🚫 Kızartmalar',
      '🚫 Hazır meyve suları',
      '🚫 Trans yağlar',
    ],
    hormoneSupportingFoods: {
      hormone: 'Östrojen Desteği',
      categories: [
        {
          name: 'Kök Sebzeler',
          emoji: '🥕',
          items: ['Havuç', 'Pancar', 'Kereviz'],
        },
        {
          name: 'Meyveler',
          emoji: '🍓',
          items: ['Çilek', 'Ahududu', 'Erik'],
        },
        {
          name: 'Protein Kaynakları',
          emoji: '🥚',
          items: ['Yumurta', 'Somon', 'Sardalya'],
        },
        {
          name: 'Sağlıklı Yağlar',
          emoji: '🐟',
          items: ['Omega-3 kaynakları', 'Zeytinyağı', 'Keten tohumu yağı'],
        },
        {
          name: 'Tohumlar & Kuruyemişler',
          emoji: '🌱',
          items: ['Keten tohumu', 'Susam', 'Ayçiçeği çekirdeği'],
        },
      ],
    },
  },

  ovulation: {
    id: 'ovulation',
    name: 'Ovülasyon',
    emoji: '🌕',
    days: '14–17. Günler',
    colorPrimary: '#F0C060',
    colorLight: '#FDF8ED',
    colorGradient: ['#F0C060', '#C9943A'],
    fastingHours: '13–15 saat',
    fastingDescription:
      'En yüksek enerji dönemi. Oruç tutmak nispeten kolay, vücut zirvede çalışıyor.',
    nutritionType: 'Hormon Destekleyici Beslenme',
    nutritionDescription:
      'Karaciğeri destekleyen ve östrojen fazlasını atan gıdalara odaklanın. Hafif ve besin yoğun beslenin.',
    hormones: [
      { name: 'Östrojen', status: 'peak', desc: 'Döngünün zirvesinde; karizmatik, sosyal ve güçlü hissediyorsunuz.' },
      { name: 'LH', status: 'peak', desc: 'Ani zirve yaparak yumurtlamayı tetikler; bu "LH surgesi" ovülasyonun işaretidir.' },
      { name: 'FSH', status: 'peak', desc: 'Folikülü son olgunluğa taşımak için zirveye çıkar.' },
      { name: 'Progesteron', status: 'rising', desc: 'Ovülasyonun hemen ardından yükselmeye başlar; luteal faza geçişi hazırlar.' },
    ],
    hormoneSummary: 'Östrojen, LH ve FSH zirveye ulaşır. Progesteron yükselmeye başlar. En enerjik ve sosyal dönem.',
    recommendedFoods: [
      '🌾 Kinoa, karabuğday (kompleks karbonhidrat)',
      '🥦 Brokoli (karaciğer desteği)',
      '🫘 Mercimek, nohut (folik asit)',
      '🌿 Maydanoz, kişniş (detoks)',
      '🍋 Limon, greyfurt (C vitamini)',
      '🫑 Kuşkonmaz (östrojen dengesi)',
      '🧄 Sarımsak, soğan (anti-inflamatuar)',
    ],
    avoidFoods: [
      '🚫 Alkol',
      '🚫 Aşırı kafein',
      '🚫 Soya (östrojen dengesini bozabilir)',
      '🚫 İşlenmiş et ürünleri',
    ],
    hormoneSupportingFoods: {
      hormone: 'LH & Östrojen Zirvesi Desteği',
      categories: [
        {
          name: 'Kök Sebzeler',
          emoji: '🫑',
          items: ['Renkli biber', 'Tatlı patates', 'Havuç'],
        },
        {
          name: 'Meyveler',
          emoji: '🍓',
          items: ['Çilek', 'Mango', 'Portakal'],
        },
        {
          name: 'Protein Kaynakları',
          emoji: '🐟',
          items: ['Ton balığı', 'Uskumru', 'Tavuk'],
        },
        {
          name: 'Sağlıklı Yağlar',
          emoji: '🥑',
          items: ['Avokado', 'Ceviz yağı', 'Ham kabak çekirdeği yağı'],
        },
        {
          name: 'Tohumlar & Kuruyemişler',
          emoji: '🥜',
          items: ['Kabak çekirdeği', 'Ceviz', 'Badem'],
        },
      ],
    },
  },

  luteal: {
    id: 'luteal',
    name: 'Luteal',
    emoji: '🌗',
    days: '18–28. Günler',
    colorPrimary: '#B06878',
    colorLight: '#FAE8EC',
    colorGradient: ['#B06878', '#8A4A58'],
    fastingHours: '12–13 saat',
    fastingDescription:
      'Progesteron yükselirken uzun oruç kortizolü artırır. Daha kısa oruç pencereleri tercih edin.',
    nutritionType: 'Ketojenik / Progesteron Destekleyici',
    nutritionDescription:
      'Progesteronu desteklemek için sağlıklı yağlar ve magnezyum alın. PMS belirtilerini azaltmak için şekerden kaçının.',
    hormones: [
      { name: 'Progesteron', status: 'rising', desc: 'Döngünün en yüksek seviyesine çıkıyor; sakinlik, uyku ihtiyacı ve iştah artışı getirir.' },
      { name: 'Östrojen', status: 'falling', desc: 'Düşüyor; bu düşüş PMS belirtilerini (sinirlilik, şişkinlik) tetikleyebilir.' },
      { name: 'LH', status: 'falling', desc: 'Ovülasyon sonrası hızla düşüyor.' },
      { name: 'FSH', status: 'falling', desc: 'Düşük seyrediyor; yeni folikül gelişimi henüz başlamadı.' },
    ],
    hormoneSummary: 'Progesteron hakimiyette. Östrojen düşerken duygular yoğunlaşabilir. Vücut dinlenme ve içe dönüş modunda.',
    recommendedFoods: [
      '🍫 Bitter çikolata (magnezyum)',
      '🥬 Koyu yapraklı yeşillikler',
      '🥣 Yulaf ezmesi (lif)',
      '🌰 Kestane (kompleks karbonhidrat)',
      '🫖 Papatya çayı (sakinleştirici)',
      '🧄 Sarımsak, pırasa (prebiyotik)',
      '🍵 Nane çayı (sindirim)',
    ],
    avoidFoods: [
      "🚫 Şeker (PMS'i kötüleştirir)",
      '🚫 Yüksek karbonhidrat',
      '🚫 Alkol',
      '🚫 Kafein (kaygıyı artırır)',
      '🚫 Dairy (süt ürünleri – hassasiyete göre)',
    ],
    hormoneSupportingFoods: {
      hormone: 'Progesteron Desteği',
      categories: [
        {
          name: 'Kök Sebzeler',
          emoji: '🍠',
          items: ['Tatlı patates', 'Balkabağı', 'Havuç'],
        },
        {
          name: 'Meyveler',
          emoji: '🍌',
          items: ['Muz', 'İncir', 'Erik'],
        },
        {
          name: 'Protein Kaynakları',
          emoji: '🐔',
          items: ['Tavuk', 'Hindi', 'Serbest gezen yumurta'],
        },
        {
          name: 'Sağlıklı Yağlar',
          emoji: '🥥',
          items: ['Hindistancevizi yağı', 'MCT yağı', 'Avokado'],
        },
        {
          name: 'Tohumlar & Kuruyemişler',
          emoji: '🥜',
          items: ['Ceviz', 'Badem', 'Fındık'],
        },
      ],
    },
  },
};

export const PHASE_ORDER = ['menstruation', 'follicular', 'ovulation', 'luteal'];
