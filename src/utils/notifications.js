import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getPhaseBoundaries } from './cycleUtils';
import { PHASES } from '../data/phases';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ─── Sabah mesajları — 3 rotasyon × 28 gün ───────────────────────────────────
// Her rotasyon kendi başına dengeli ve eksiksiz bir 28 günlük settir.
// Rotasyon indeksi: cycleNumber % 3

const MORNING = {
  menstruation: [
    // ── Rotasyon 0 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Yeni döngü, yeni başlangıç 🌑',
        body: 'Vücudun sıfırlanıyor. Bugün ona alan aç.',
        detail: 'Menstrüasyon fazının ilk günü. Östrojen ve progesteron en düşük seviyede — bu yüzden yorgunluk, içe kapanma veya ağrı hissetmek tamamen normal.\n\nBugün vücudun sıfırlanıyor. Buna direnmek yerine akışa bırak kendini. Hafif bir oruç, bol su ve sıcak içecekler bu günlerde en iyi arkadaşların.\n\nTüyo: Karın bölgesine sıcak uygulama + nane çayı kramp için gerçekten işe yarıyor. 🌿',
      },
      {
        title: 'Dinlenmek de bir eylem 🌑',
        body: 'Bugün kendinle olmak yeterli.',
        detail: 'Döngünün ikinci günü. Hormonların en düşük noktası bu civarda.\n\nBugün yapmak zorunda olmadığın şeyleri listele ve o listedeki her şeyi bırak. Vücudun seninle değil, senin için çalışıyor.\n\nBol su, demir açısından zengin besinler ve sıcak bir ortam — bugün ihtiyacın olan bu. 💙',
      },
      {
        title: 'Hafifçe devam 🌑',
        body: 'Ağır yükleri bırak, vücudun zaten çalışıyor.',
        detail: 'Üçüncü gün. Bazı kadınlar bu noktada hafif bir rahatlama hisseder — ağrılar azalmaya başlar.\n\nHafif bir yürüyüş veya yin yoga bugün sana iyi gelebilir. Zorlamak yerine, bedeni nazikçe canlandırmak bu dönemde en akıllıca seçim.\n\nMagnezyum alıyor musun? Bu mineral hem krampları hem de ruh halini destekliyor. 🌿',
      },
      {
        title: 'Neredeyse bitti 🌑',
        body: 'Biraz daha sabır. Enerji yakında geri gelecek.',
        detail: 'Menstrüasyonun son günlerine yaklaşıyorsun. Vücudun yavaş yavaş toparlanıyor, hormonlar çıkışa geçiyor.\n\nYarın ya da öbür gün foliküler faz başlayacak — enerji geri dönecek. Bunu bilmek bugünü biraz daha kolaylaştırıyor değil mi?\n\nDemir depolarını doldurmak için iyi bir gün: kırmızı et, mercimek veya ıspanak harika seçimler. 🥬',
      },
      {
        title: 'Son gün 🌑',
        body: 'Yarın foliküler faz başlıyor. Hazırlan.',
        detail: 'Menstrüasyonun son günü. Yarın foliküler faz başlıyor ve enerji dalgası kapıda.\n\nBugün biraz hazırlık yapabilirsin: başlamak istediğin bir şey, harekete geçmek istediğin bir plan. Enerji gelince hazır olacaksın.\n\nBu döngüyü tamamladığın için kendine minnettarlık duy. Her ay yenileniyor, güçleniyorsun. 🌸',
      },
    ],
    // ── Rotasyon 1 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Dur, bir nefes al 🌑',
        body: 'Vücudun bu hafta çok şey yapıyor. Senin yapman gereken: izin vermek.',
        detail: 'Döngünün ilk günü ve hormonların en düşük noktası. Bu yüzden yorgun, ağır veya duygusal hissetmek bozukluk değil — tam olarak olması gereken bu.\n\nBugün kendinden beklentini sıfırla. Bitirmek zorunda olmadığın her şeyi bırak. Vücuduna "yapabilirsin" demek için bu haftayı beklemek zorunda değilsin.\n\nSıcak bir şey iç, rahatla. Dinlenmek de bir üretimdir. 🌿',
      },
      {
        title: 'Sen buradasın 🌑',
        body: 'İkinci gün. Bugün sadece burada olmak yeterli.',
        detail: 'İkinci gün. Belki bugün daha iyi, belki daha zor. Her ikisi de geçerli.\n\nBu günlerde kendini bir hastaya bakar gibi bak: ne istiyorsa ver, ne istemiyorsa zorla. Sıcak çorba, sıcak banyo, erken uyku — bunlar küçük ama gerçek destekler.\n\nDuygu dalgaları varsa onlara direnmene gerek yok. Bu faz kısa. 💙',
      },
      {
        title: 'Akış içinde 🌑',
        body: 'Üçüncü gün. Biraz daha kolay hissedebilirsin — ve bu gerçek.',
        detail: 'Menstrüasyonun üçüncü günü. Bazı kadınlar bu noktada ağrıların hafiflemesiyle birlikte küçük bir rahatlama fark eder.\n\nHafif bir yürüyüş bugün hem vücuduna hem de zihnine iyi gelir. Uzun değil — 15-20 dakika bile fark yaratır.\n\nBugün demir deposunu destekle: mercimek, ıspanak, pekmez. Kaybedilen demir enerjiyle doğrudan bağlantılı. 🥬',
      },
      {
        title: 'Hemen hemen geçti 🌑',
        body: 'Enerji yavaş yavaş geri dönmeye başlıyor. Fark edebilirsin.',
        detail: 'Dördüncü gün. Hormonlar yavaşça yukarı dönmeye başlıyor — bazen bu günlerde küçük bir "ışık" hissi gelir.\n\nBunu zorlamanın zamanı değil henüz, ama vücudunu nazikçe canlandırabilirsin: bol su, vitamin C, hafif hareket.\n\nYarın ya da öbür gün foliküler başlayacak. Bu döngüyü geride bırakıyorsun. 🌱',
      },
      {
        title: 'Güçlüsün 🌑',
        body: 'Bu döngüyü atlattın. Her ay biraz daha iyi tanıyorsun kendini.',
        detail: 'Menstrüasyonun son günü. Yarın foliküler faz başlıyor.\n\nBu fazı geçirmek için ne yaptın bu sefer? Ne işe yaradı? Bu küçük gözlemler, her döngüde kendinle ilgili bir şey öğretir.\n\nYarın enerji geri dönecek. Bu geçişi heyecanla bekleyebilirsin. 🌸',
      },
    ],
    // ── Rotasyon 2 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Bugün sıcaklık günü 🌑',
        body: 'Sıcak çay, sıcak duş, sıcak ortam — bugün en iyi üçlü bunlar.',
        detail: 'Menstrüasyonun ilk günü. Ağrı ve rahatsızlık için en etkili doğal yöntem: ısı.\n\nKarın bölgesine sıcak termal yastık veya sıcak su torbası koy. Nane, zencefil veya papatya çayı yudumla. Sıcak bir duş al.\n\nKafein, soğuk su ve işlenmiş gıdadan bugün uzak dur — bunlar spazmı artırır. Bu üçlüyü bugün dene: gerçekten işe yarıyor. ☕',
      },
      {
        title: 'Demir deposu 🌑',
        body: 'Bugün vücudun demir istiyor. Onu ver.',
        detail: 'İkinci gün. Kanama ile birlikte demir kaybı yaşanıyor — bu enerji düşüklüğünün önemli bir nedeni.\n\nBugün demir açısından zengin besinleri önceliklendir: kırmızı et, mercimek, ıspanak, kuru kayısı, kabak çekirdeği.\n\nC vitamini ile birlikte tüketmek emilimi artırır — mercimek çorbasına limon sık. Çay veya kahveyi yemekten 1 saat uzakta tüket. 🥬',
      },
      {
        title: 'Hafif hareket, büyük fark 🌑',
        body: 'On dakika yürüyüş. Gerçekten işe yarıyor.',
        detail: 'Üçüncü gün. Egzersiz istemiyorsun — ve bu çok normal.\n\nAma hafif aerobik hareket endorfin salgılatır ve kramp şiddetini azaltır. Yoğun değil — 10-15 dakika tempolu yürüyüş bile fark yaratır.\n\nYoga ve hafif esneme de harika seçenek. "Yin yoga menstrüasyon" araması sana çok şey verebilir bugün. 🧘',
      },
      {
        title: 'Kafein bugün düşman 🌑',
        body: 'Papatya çayı çok daha iyi bir arkadaş bugün.',
        detail: 'Dördüncü gün. Kafein kan damarlarını daraltır ve menstrüasyon ağrısını artırabilir.\n\nSabah kahvesiz olmak zorsa, miktarı yarıya indir ve mutlaka yedikten sonra iç.\n\nAlternatifler: papatya çayı (kramp giderici), zencefil çayı (anti-inflamatuar), nane çayı (kas gevşetici). Bu üçü bu günlerde gerçek arkadaşın. 🍵',
      },
      {
        title: 'Son hazırlık 🌑',
        body: 'Yarın foliküler başlıyor. Enerjin için bugün iyi bir zemin hazırla.',
        detail: 'Son gün. Yarın foliküler faz başlıyor ve vücudun hazırlanıyor.\n\nBugün akşamına kadar: bol su iç, magnezyum açısından zengin bir şeyler ye (ceviz, badem, koyu yeşillikler), erken uyu.\n\nFoliküler fazı güçlü başlatmak için bugünkü hazırlık çok önemli. Yatırım şimdi başlıyor. 🌱',
      },
    ],
  ],

  follicular: [
    // ── Rotasyon 0 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Enerji geri döndü 🌒',
        body: 'Hissedebiliyorsun değil mi? Bu faz seninle.',
        detail: 'Foliküler faz başladı. Östrojen yükselmeye başlıyor ve bunu enerjinde, ruh halinde, odaklanmanda hissedeceksin.\n\nBu faz yeni başlangıçlar için biçilmiş kaftan. Yeni bir alışkanlık, proje veya hedef için daha iyi bir zaman yok.\n\nOruç bu dönemde vücudun için çok daha faydalı — metabolizma hızlanıyor, yağ yakımı kolaylaşıyor. 💪',
      },
      {
        title: 'Yaratıcılığın zirvede 🌒',
        body: 'Yeni fikirler, yeni başlangıçlar için mükemmel gün.',
        detail: 'Foliküler fazın ikinci günü. Beyin bu dönemde yeni bağlantılar kurmaya, yaratıcı düşünmeye çok daha açık.\n\nErtelemişsen bir proje var, bugün başla. Bir karar vermekte zorlanıyorsan, bugün daha net düşünebilirsin.\n\nBu enerjiyi saklamaya çalışma — kullan. 🌟',
      },
      {
        title: 'Bugün güçlüsün 🌒',
        body: 'Östrojen yükseliyor, sen de onunla yüksel.',
        detail: 'Östrojen yükselmeye devam ediyor. Vücut giderek daha fazla enerji üretiyor, kaslar daha çabuk toparlanıyor.\n\nEgzersiz için harika bir gün. Daha önce yapmaktan çekindiğin hareketi bugün dene — vücudun sana cevap verecek.\n\nBeslenmende fermente gıdalara yer ver: yoğurt, kefir, turşu. Bağırsak sağlığını desteklemek bu fazda çok önemli. 🥗',
      },
      {
        title: 'Motivasyonunu kullan 🌒',
        body: 'Bu enerji geçici — en değerli işlerine harca.',
        detail: 'Foliküler fazın ortasındayız. Bu enerji ve motivasyon geçici — döngünün geri kalanında bu kadar yüksek olmayacak.\n\nEn önemli, en zorlu, en değerli işini bugün yap. Bu faz için biriktirilmiş görevlerin varsa, şimdi harekete geçme zamanı.\n\nKafein ve şekerden değil, östrojenden gelen doğal bir enerji bu. Farkını hissedeceksin. ✨',
      },
      {
        title: 'Vücudun seninle 🌒',
        body: 'Oruç bu fazda çok daha kolay. Fırsatı değerlendir.',
        detail: 'Beşinci foliküler gün. Hormonların seni desteklediği bu dönemde oruç tutmak çok daha kolay hissettiriyor — ve bu gerçek.\n\nOruç pencereni genişletmeyi düşünebilirsin. 13-15 saat bu fazda vücudun için ideal.\n\nSosyal olmak için de güzel bir dönem. Enerji dışa dönük, iletişim akıcı. 💫',
      },
      {
        title: 'Sosyalleş, üret, hareket et 🌒',
        body: 'Bu fazın enerjisini nerede harcıyorsun?',
        detail: 'Foliküler fazın altıncı günü. Bu enerjiyi nerede harcıyorsun?\n\nBu faz sosyalleşmek, yeni insanlarla tanışmak, eski bağlantıları tazelemek için mükemmel. Beyin yeni bilgilere de çok açık — öğrenmek istediğin bir şey varsa şimdi.\n\nKendine küçük bir ödül ver bugün. Bu enerjiyi beslemek önemli. 🌺',
      },
      {
        title: 'Foliküler fazın son günleri 🌒',
        body: 'Enerjinin tadını çıkar, zirve yaklaşıyor.',
        detail: 'Ovülasyona yaklaşıyoruz. Enerji hâlâ yüksek ama yakında zirveye ulaşacak.\n\nBu günlerde başladığın şeylere devam et — ivme kazanmış olan her şeyi sürdür.\n\nBeslenmende omega-3\'e dikkat et: somon, sardalya, keten tohumu. Ovülasyona hazırlık için mükemmel. 🐟',
      },
      {
        title: 'Yarın büyük gün 🌒',
        body: 'Ovülasyon geliyor. Döngünün en parlak anı.',
        detail: 'Foliküler fazın son günü. Yarın ovülasyon başlıyor — döngünün en parlak, en enerjik anı geliyor.\n\nKendini hazır hissediyor musun? Vücudun zaten hazır.\n\nYarın için planladığın özel bir şey var mı? Ovülasyon fazı büyük adımlar için ideal. 🌟',
      },
    ],
    // ── Rotasyon 1 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Kapı açıldı 🌒',
        body: 'Foliküler faz başladı. İçerde daha iyi hissediyorsun değil mi?',
        detail: 'Foliküler faz başladı ve östrojen yükselmeye başladı. Bu değişimi hissedebilirsin: sabah kalkmak biraz daha kolay, düşünceler biraz daha net, dünya biraz daha güzel.\n\nBu değişim gerçek — hormonal, ölçülebilir. Ve bu faz boyunca artacak.\n\nBugün küçük bir hedef koy kendine. Foliküler fazın enerjisi hedeflerle çok iyi çalışır. 🌱',
      },
      {
        title: 'Yeni bağlantılar kur 🌒',
        body: 'Bu fazda insanlarla olmak daha doğal geliyor. Bir mesaj at.',
        detail: 'İkinci foliküler gün. Östrojen sosyal bağlanmayı destekleyen hormon — bu dönemde insanlarla olmak, iletişim kurmak çok daha akıcı.\n\nUzun zamandır arayamadığın, mesaj atamadığın, buluşamadığın biri var mı? Bugün için harika bir gün.\n\nYeni bir çevre, yeni bir aktivite — bu fazın sosyal enerjisini değerlendir. 💫',
      },
      {
        title: 'Cesaret günü 🌒',
        body: 'Bu fazda risk almak, denemek daha kolay. Ne deneyeceksin?',
        detail: 'Üçüncü foliküler gün. Özgüven yükseliyor, kaygı düşüyor. Beyin yeni şeyler denemeye çok daha açık bu dönemde.\n\nErtelemişsen bir şey — yeni bir iş, yeni bir konuşma, yeni bir alışkanlık — bugün başlamak için mükemmel zaman.\n\nBaşlamak, bazen en zor adımdır. Ve bugün o adım çok daha kolay. 💪',
      },
      {
        title: 'Öğrenmek için harika gün 🌒',
        body: 'Beyin yeni bilgileri bu fazda çok daha iyi işliyor.',
        detail: 'Dördüncü foliküler gün. Östrojen hafızayı ve öğrenme kapasitesini artırır — bu dönemde yeni bir şeyler öğrenmek, okumak, ders almak çok daha verimli.\n\nBir kurs, bir kitap, bir podcast — bugün bunlara zaman ayırmak çok iyi bir yatırım.\n\nNotlar al, fikirler yaz. Foliküler fazın nörolojik avantajını kullan. 📚',
      },
      {
        title: 'Özgünlük zamanı 🌒',
        body: 'Bu fazda sesi çıkarmak daha kolay. Gerçekten ne istiyorsun?',
        detail: 'Beşinci foliküler gün. Progesteron düşük, östrojen yüksek — bu denge içsel sesi güçlendirir.\n\nBugün kendine sor: Bu döngüde gerçekten ne yapmak istiyorum? Hangi adımı atmaktan kaçınıyorum?\n\nCevabı not al. Foliküler fazın netliği, luteal fazın karmaşasından çok farklıdır — bu cevabı hatırlamak değerli olacak. 🌟',
      },
      {
        title: 'Bedenini besle 🌒',
        body: 'Bu fazda protein ve omega-3 çok kıymetli. Bugün özellikle dikkat et.',
        detail: 'Altıncı foliküler gün. Östrojen kas sentezini destekliyor ve metabolizma hızlanıyor — bu dönemde beslenme özellikle önemli.\n\nKaliteli protein her öğünde: yumurta, tavuk, baklagiller, balık. Omega-3 bu fazda hormonal dengeyi destekler: ceviz, keten tohumu, somon.\n\nBu hafta fermente gıdalara da yer ver: kefir, yoğurt, turşu. Bağırsak sağlığı = hormonal sağlık. 🥗',
      },
      {
        title: 'Zirveden önce son güç 🌒',
        body: 'Ovülasyon yakın. Bu enerjiyi son kez dolu dolu kullan.',
        detail: 'Yedinci foliküler gün. Ovülasyona iki gün kaldı ve enerji en yüksek noktasına yaklaşıyor.\n\nBu son iki günde en önemli görevlerini, en anlamlı konuşmalarını, en cesur adımlarını planla.\n\nVücudun sana enerji veriyor. Sen de ona kullanacak bir amaç ver. ✨',
      },
      {
        title: 'Yarın zirve 🌒',
        body: 'Foliküler son gün. Yarın ovülasyon başlıyor. Hazır mısın?',
        detail: 'Foliküler fazın son günü. Yarın ovülasyon başlayacak — döngünün en parlak, en enerjik anı.\n\nBugün: iyi ye, iyi uyu, güzel bir şeyler planla. Yarına hazırlan.\n\nBu döngüde foliküler fazı iyi kullandın mı? Hangi adımı attın? Küçük de olsa, önemli. 🌟',
      },
    ],
    // ── Rotasyon 2 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Motoru çalıştır 🌒',
        body: 'Foliküler faz başladı. Enerji geri geliyor — fark edeceksin.',
        detail: 'Foliküler faz başladı. Östrojen yükseliyor, metabolizma hızlanıyor, zihin netleşiyor.\n\nBugün küçük bir başlangıç yap: ertelediğin bir görevi başlat, bir hedef belirle, bir alışkanlık için ilk adım at.\n\nBaşlamak en zor kısımdır. Ve bugün o adım çok daha kolay. ⚡',
      },
      {
        title: 'Protein haftası 🌒',
        body: 'Foliküler fazda protein ihtiyacın yüksek. Her öğünde iyi bir kaynak seç.',
        detail: 'İkinci foliküler gün. Östrojen kas sentezini destekliyor ve metabolizma hızlanıyor — bu dönemde protein tüketimi çok değerli.\n\nHer öğünde kaliteli protein: yumurta, tavuk, ton balığı, mercimek, nohut, yoğurt.\n\nFermente gıdalar da bu fazda mükemmel: kefir, yoğurt, turşu — bağırsak sağlığı ve hormonal denge için. 🥚',
      },
      {
        title: 'Güçlü egzersiz zamanı 🌒',
        body: 'HIIT, ağırlık, koşu — vücudun bugün bunlara hazır.',
        detail: 'Üçüncü foliküler gün. Kas gücü, dayanıklılık ve toparlanma bu fazda zirveye yakın.\n\nYoğun egzersiz için en iyi zaman: HIIT, ağırlık antrenmanı, koşu. Vücudun şu an en iyi yanıt veriyor.\n\nFitness hedeflerin varsa, bu haftayı ön plana al. Bu pencereyi kullan. 💪',
      },
      {
        title: 'Omega-3 haftası 🌒',
        body: 'Somon, sardalya, ceviz — bu fazda hormonal denge için altın değerinde.',
        detail: 'Dördüncü foliküler gün. Omega-3 yağ asitleri ovülasyon öncesi hormonal dengeyi destekler ve ileride PMS\'i azaltır.\n\nBu hafta menüne ekle: somon, sardalya, uskumru, keten tohumu, ceviz, chia tohumu.\n\nŞimdiki yatırım, döngünün son haftasında hissedilir. Erken beslenme önemli. 🐟',
      },
      {
        title: 'Oruç penceresini genişlet 🌒',
        body: '14-16 saat bu fazda mükemmel çalışıyor. Deneyebilirsin.',
        detail: 'Beşinci foliküler gün. Östrojen insülin duyarlılığını artırır — bu fazda aralıklı oruç en verimli çalışır.\n\n14-16 saat oruç hedefle bu hafta. Örneğin akşam 20:00\'den sabah 10:00-12:00\'ye kadar.\n\nBu fazda acıkmadan oruç tutabildiğini fark edeceksin. Hormonal avantajı kullan. ⏰',
      },
      {
        title: 'Lif ve bağırsak 🌒',
        body: 'Bağırsak sağlığı = hormonal sağlık. Bugün buna dikkat et.',
        detail: 'Altıncı foliküler gün. Östrojen bağırsak mikrobiyomu aracılığıyla metabolize edilir — sağlıklı bağırsak, dengeli hormonal döngü demektir.\n\nPrebiyotik lif kaynakları: soğan, sarımsak, pırasa, muz, yulaf, elma.\n\nProbiyotik: günlük yoğurt veya kefir. Bu ikili bu fazın en güçlü destekçileri. 🥗',
      },
      {
        title: 'Anti-inflamatuar hazırlık 🌒',
        body: 'Ovülasyon öncesi vücudu destekle. Zerdeçal, zencefil, yeşillikler.',
        detail: 'Yedinci foliküler gün. Ovülasyon hafif bir inflamatuar süreçtir — bunu desteklemek için anti-inflamatuar besinler çok değerli.\n\nBugün ve yarın: zerdeçal (kara biberle), zencefil, yeşil yapraklı sebzeler, çilek, yaban mersini.\n\nŞeker ve işlenmiş gıdayı minimize et. Vücudunu ovülasyona hazırlıyorsun. 🌟',
      },
      {
        title: 'Yarın zirve — hazır mısın? 🌒',
        body: 'Son foliküler gün. Vücudun en iyi yakıtı hak ediyor.',
        detail: 'Foliküler fazın son günü. Yarın ovülasyon başlıyor.\n\nBugün: bol su, antioksidan açısından zengin besinler (çilek, nar, renkli sebzeler), erken uyku.\n\nYarın için büyük bir şey planla. Ovülasyon enerjisi için hazır olmak, onu çok daha iyi kullanmana yardımcı olur. 🌸',
      },
    ],
  ],

  ovulation: [
    // ── Rotasyon 0 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Bugün zirvede 🌕',
        body: 'Döngünün en güçlü günü. Her şey daha kolay bugün.',
        detail: 'Ovülasyon başladı. Östrojen ve LH zirveye ulaştı — bu döngünün en güçlü anındasın.\n\nEnerji, özgüven, karizman, iletişim gücün — hepsi maksimumda. Önemli bir konuşman, sunumun veya müzakerenin varsa bugün yap.\n\nVücut bu dönemde orucu da çok iyi kaldırıyor. Zirvede çalışan bir motor gibi. 🌟',
      },
      {
        title: 'Karizma yüksek 🌕',
        body: 'İletişim, sunum, müzakere — bugün hepsi sende.',
        detail: 'Ovülasyonun ikinci günü. Östrojen ve testosteron bir arada yüksek — bu kombinasyon özgüveni ve çekiciliği artırıyor.\n\nBugün sosyal olmak için harika. Yeni insanlarla tanışmak, ilişkileri güçlendirmek, görünür olmak — bunlar için tam zaman.\n\nKendin için bir şey yap bugün. Hak ediyorsun. 💃',
      },
      {
        title: 'Son iki gün 🌕',
        body: 'Ovülasyonun enerjisini iyice hisset.',
        detail: 'Ovülasyonun üçüncü günü. Enerji hâlâ çok yüksek ama yavaş yavaş luteal faza hazırlanmaya başlayacak.\n\nBu fazda başladığın şeyleri tamamlamak için son şans. Luteal fazda içe dönmek isteyeceksin — şimdi dışarı aç.\n\nAntioksidan açısından zengin yiyecekler bu dönemde faydalı: renkli sebzeler, meyveler, kuruyemişler. 🌈',
      },
      {
        title: 'Güzel bitiyor 🌕',
        body: 'Yarın luteal. Biraz yavaşlamaya hazırlan.',
        detail: 'Ovülasyonun son günü. Bu parlak dönemi iyi değerlendirdin mi?\n\nYarın luteal faz başlıyor. Progesteron yükselmeye başlayacak ve içe dönme ihtiyacı artacak. Bu geçiş çok doğal.\n\nBugün kendinle bir an dur: bu döngüde neleri başardın? Neye minnetsin? 🌸',
      },
    ],
    // ── Rotasyon 1 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Zirve burada 🌕',
        body: 'Ovülasyon başladı. Bu hafta her şey daha akıcı.',
        detail: 'Ovülasyon başladı. Östrojen ve LH zirveye ulaştı — güç, netlik ve özgüven maksimumda.\n\nBüyük bir karar vermek, zor bir konuşma yapmak, önemli bir adım atmak için bu fazı beklemek bilinçli bir strateji. Ve bu hafta burada.\n\nKendin için bir şey yap bugün. Sana yakışan bir şey. 💃',
      },
      {
        title: 'İfade et 🌕',
        body: 'Bu fazda içinden gelenler daha güçlü. Yaratıcılığını kullan.',
        detail: 'Ovülasyonun ikinci günü. Sadece iletişim değil — yaratıcılık da bu dönemde zirveye ulaşır.\n\nYazmak, çizmek, müzik yapmak, fotoğraf çekmek, bir şeyler inşa etmek — bugün bunlara zaman ayırmak çok tatmin edici olur.\n\nKendini ifade etmenin en kolay olduğu zamandasın. Bunu kullan. 🎨',
      },
      {
        title: 'Görün 🌕',
        body: 'Bugün sosyal olmak, görünmek, bağlantı kurmak için harika bir gün.',
        detail: 'Ovülasyonun üçüncü günü. Karizman, iletişim gücün ve çekiciliğin bu dönemde doğal olarak en yüksekte.\n\nBir etkinliğe git, bir görüşmeye katıl, yeni insanlarla tanış. Bu hafta görünür olmak — hem profesyonel hem kişisel anlamda — çok daha kolay.\n\nBu enerjiyi fırsata çevir. 🌟',
      },
      {
        title: 'Son parlak gün 🌕',
        body: 'Yarın luteal başlıyor. Bugün son bir şeyi tamamla.',
        detail: 'Ovülasyonun son günü. Bu enerjik ve açık dönem kapanıyor.\n\nBitirmek istediğin bir şey var mı? Söylemek istediğin bir şey? Atmak istediğin son bir adım?\n\nYarın luteal faz başlayacak. Yavaşlamak da güzel — ama bugünü tam kullan. 🌸',
      },
    ],
    // ── Rotasyon 2 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Güç rekorun bugün 🌕',
        body: 'Egzersizde sınırını zorla. Vücudun zirve performansta.',
        detail: 'Ovülasyon başladı. Testosteron ve östrojen birlikte yüksek — güç, dayanıklılık ve koordinasyon bu dönemde en yüksek seviyede.\n\nKişisel rekoru kırmak için en iyi gün. Ağırlık artır, koşu hızını yükselt, en zorlu dersi seç.\n\nToparlanma da bu fazda hızlı — kaslar daha çabuk yenileniyor. Vücudun şu an bir süper güç modunda. 🏃‍♀️',
      },
      {
        title: 'Antioksidan günü 🌕',
        body: 'Yaban mersini, nar, kırmızı biber — ovülasyon sırasında bunlar çok önemli.',
        detail: 'Ovülasyonun ikinci günü. Ovülasyon süreci oksidatif stres yaratır — antioksidanlar bu stresi azaltır.\n\nBugün ve yarın özellikle: yaban mersini, nar, çilek, kırmızı ve turuncu biber, koyu yapraklı yeşillikler.\n\nE vitamini de bu dönemde çok değerli: fındık, badem, ay çekirdeği. Bunları atıştırmalık olarak seç. 🫐',
      },
      {
        title: 'Sahneye çık 🌕',
        body: 'Sunum, görüşme, önemli konuşma — bugün bunlar için biçilmiş kaftan.',
        detail: 'Ovülasyonun üçüncü günü. Ses tonu, ifade gücü ve ikna kabiliyeti bu dönemde doğal olarak en yüksek.\n\nSunum yapman, bir şeyi savunman, önemli bir görüşmeye katılman mı gerekiyor? Bugün.\n\nZamanlama stratejidir. Ve sen bu stratejiyi artık biliyorsun. 👑',
      },
      {
        title: 'Geçişe hazırlan 🌕',
        body: 'Yarın luteal başlıyor. Son enerji gününü bilinçli kullan.',
        detail: 'Ovülasyonun son günü. Yarın luteal faz başlayacak ve ritim değişecek.\n\nBugün: bitirilmesi gereken son önemli görevleri tamamla. Büyük kararlar al. Dışarıya aç.\n\nAkşam: erken uyu. Yarından itibaren vücudun yavaşlamak isteyecek — ve buna izin vereceksin. 🌗',
      },
    ],
  ],

  luteal: [
    // ── Rotasyon 0 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Yavaşlamak da bir güç 🌗',
        body: 'Progesteron yükselirken zorlamana gerek yok.',
        detail: 'Luteal faz başladı. Progesteron yükseliyor ve vücudun doğal ritmi içe dönmeye, yavaşlamaya başlıyor.\n\nBuna direnmene gerek yok. Yavaşlamak zayıflık değil — bu fazın zekâsı.\n\nOrucu kısa tut: 12-13 saat yeterli. Uzun oruç bu dönemde kortizolü artırabilir, PMS\'i kötüleştirebilir. 🌿',
      },
      {
        title: 'Detaylara dikkat 🌗',
        body: 'Bu fazda beyin analitik modda. Bitmemiş işleri bitir.',
        detail: 'Luteal fazın ikinci günü. Progesteron beyni analitik moda geçiriyor — detaylara dikkat artar, eleştirel düşünce güçlenir.\n\nBu enerjiyi kullan: denetleme, düzeltme, tamamlama işleri için ideal. Yeni başlangıçlar değil, bitirilecek işler.\n\nMagnezyum bu dönemde senin en iyi arkadaşın: bitter çikolata, ceviz, koyu yapraklı yeşillikler. 🍫',
      },
      {
        title: 'Bugün kendinle kal 🌗',
        body: 'İçe dönmek zayıflık değil, bu fazın doğası.',
        detail: 'Luteal fazın üçüncü günü. İçe dönme isteği güçlenebilir — bu tamamen normal.\n\nSosyal taleplerini azaltmak, yalnız zaman geçirmek, derin düşünmek için izin ver kendine. Bu faz sezgini güçlendiriyor.\n\nUyku düzenine özellikle dikkat et bu dönemde. Progesteron uyku kalitesini etkiliyor. 😴',
      },
      {
        title: 'Vücudunu dinle 🌗',
        body: 'Ne istediğini biliyorsun. Ona kulak ver.',
        detail: 'Vücudun ne söylüyor?\n\nBu fazda kendini zorlama sinyalleri daha güçlü gelir. "Hayır" demeyi kolaylaştıran progesteron aslında bir hediye — sınırlarını net görürsün.\n\nGünlük oruç takibini yapıyor musun? Bu fazda 12-13 saat oruç hem uygulanabilir hem de faydalı. 💙',
      },
      {
        title: 'Magnezyum günü 🌗',
        body: 'Bitter çikolata, ceviz, yeşillikler — vücudun bunları seviyor.',
        detail: 'Magnezyum eksikliği bu dönemdeki PMS belirtilerini önemli ölçüde kötüleştirebilir.\n\nBitter çikolata (%70+), ceviz, badem, kabak çekirdeği, koyu yapraklı yeşillikler — bunlar magnezyum deposu.\n\nŞekerden uzak dur bugün. Şeker bu fazda PMS\'i, şişkinliği ve ruh hali dalgalanmalarını artırıyor. 🌰',
      },
      {
        title: 'Sınır koymak normaldir 🌗',
        body: "'Hayır' demek bu fazda çok daha kolay. Kullan onu.",
        detail: 'Progesteron yükseldikçe tolerans azalabilir — bu çok normal bir hormonal tepki.\n\nBugün seni rahatsız eden şeyleri fark edersen, bu fazın bir özelliği olduğunu bil. Ama gerçek bir sınır ihtiyacını da görmezden gelme.\n\nKendine nazik ol. Başkalarına nazik ol. Bu geçici. 🤍',
      },
      {
        title: "PMS'e karşı en iyi silah 🌗",
        body: 'Şekerden uzak dur, magnezyum al, su iç.',
        detail: 'Eğer PMS belirtileri başlıyorsa, en etkili stratejiler:\n\n• Şeker ve alkol: kesinlikle azalt\n• Kafein: öğleden sonra kes\n• Magnezyum: günde 200-400mg\n• Su: normalden fazla iç\n• Egzersiz: hafif yürüyüş, yoga\n\nBunların hepsini aynı anda yapmak zorunda değilsin — bir tane bile fark yaratır. 💪',
      },
      {
        title: 'Neredeyse bitti 🌗',
        body: 'Son düzlükteysin. Kendine nazik olmayı unutma.',
        detail: 'Son düzlükteysin.\n\nEğer bu döngüde zorlandıysan, bu tamamen normal. Her döngü farklı — bazen luteal kolay geçer, bazen zor.\n\nKendine bu döngü boyunca ne kadar iyi baktığını düşün. Küçük adımlar bile sayılır. 🌸',
      },
      {
        title: 'Vücudun hazırlanıyor 🌗',
        body: 'Yeni döngü yaklaşıyor. Dinlenme vakti.',
        detail: 'Yeni döngüye iki gün kaldı. Vücudun gebelik gerçekleşmediğinde progesteron düşürmeye başlıyor.\n\nBu düşüş duygu yoğunluğunu artırabilir. Buna hazırlıklı ol ama bunalmana gerek yok.\n\nDinlenme, su ve sıcak yiyecekler bu son günlerde seni destekleyecek. 🌿',
      },
      {
        title: 'Son iki gün 🌗',
        body: 'Yarın menstrüasyon. Vücuduna alan aç.',
        detail: 'Luteal fazın son iki günü. Progesteron hızla düşüyor — hassasiyet, yorgunluk veya duygusallık artabilir.\n\nKendine ekstra alan ver. Planlarını sadeleştir, beklentileri düşür.\n\nYarın ya da öbür gün menstrüasyon başlayacak ve yeni bir döngü açılacak. 🌑',
      },
      {
        title: 'Döngü tamamlanıyor 🌗',
        body: 'Yarın her şey yeniden başlayacak.',
        detail: 'Bu döngünün son günü. Yarın menstrüasyon başlayacak ve her şey yeniden başlayacak.\n\nBu döngüde ne öğrendin kendin hakkında? Hangi faz sana en iyi hissettirdi? Hangi günler zordu?\n\nHer döngü bir ders. Sen her ay biraz daha güçleniyorsun. 💪🌸',
      },
    ],
    // ── Rotasyon 1 ──────────────────────────────────────────────────────────
    [
      {
        title: 'Ritim değişiyor 🌗',
        body: 'Vücudun farklı bir modda. Buna direnme, bununla git.',
        detail: 'Luteal faz başladı. Progesteron yükseliyor ve vücudun ritmi değişiyor — daha yavaş, daha içe dönük, daha sakin.\n\nBu değişimi bir kayıp olarak değil, farklı bir enerji olarak gör. Bu faz analitik ve sezgisel düşünce için çok güçlü.\n\nBugün planlarını biraz sadeleştir. Enerjini doğru yerlere harca. 🌿',
      },
      {
        title: 'Derin düşünce modu 🌗',
        body: 'Bu fazda beyin detayları ve sezgiyi birlikte kullanıyor.',
        detail: 'İkinci luteal gün. Progesteron analitik düşünceyi güçlendiriyor — bitmemiş işleri bitirmek, detayları kontrol etmek, planları gözden geçirmek için ideal.\n\nYeni başlangıçlar için foliküler fazı bekle. Şimdi tamamlama zamanı.\n\nBu fazda aldığın kararlar genellikle çok gerçekçi ve dürüsttür. Sezgine güven. 🔍',
      },
      {
        title: 'Kendinle zaman 🌗',
        body: 'Bugün yalnız kalmak istiyorsan, bu bir ihtiyaç. Karşıla onu.',
        detail: 'Üçüncü luteal gün. İçe dönme isteği artıyor — sosyal enerji azalıyor, yalnız zaman daha çekici geliyor.\n\nBuna izin ver. Yalnız zaman geçirmek, kendinle bağlantı kurmak bu fazda çok değerli.\n\nBugün için kendin adına bir şey planla: bir film, bir kitap, bir yürüyüş. Sadece sen. 💙',
      },
      {
        title: 'Sınırların senin 🌗',
        body: "'Hayır' diyebilmek bu fazda çok daha kolay. Bunu fark ettiysen, iyi.",
        detail: 'Dördüncü luteal gün. Progesteron toleransı azaltır — bu bazen sinirlilik olarak yaşanır, ama aslında sınırları netleştirir.\n\nBugün seni rahatsız eden şeyleri fark ediyorsan, bu önemli bilgiler. Belki bir sonraki foliküler fazda bu konuşmayı yapman gerekiyor.\n\nŞimdilik: duyguyu not al, eylemi ertele. 🤍',
      },
      {
        title: 'Beslenme öncelik 🌗',
        body: 'Bu fazda vücudun çok çalışıyor. Doğru yakıt çok önemli.',
        detail: 'Beşinci luteal gün. Progesteron bazal metabolizma hızını artırır — vücut daha fazla enerji tüketiyor.\n\nKompleks karbonhidrat bu dönemde çok değerli: tatlı patates, yulaf, tam tahıl. Kan şekerini sabit tutan besinler ruh halini de dengeler.\n\nMagnezyum ve B6 bu dönemde en önemli iki destekçin: ceviz, badem, muz, tavuk, nohut. 🍠',
      },
      {
        title: 'Küçük ritüeller 🌗',
        body: 'Bu fazda kendine küçük bakım ritüelleri çok iyi gelir.',
        detail: 'Altıncı luteal gün. Küçük ama kasıtlı öz-bakım davranışları bu fazda çok büyük etki yaratır.\n\nBugün için bir şey seç: sıcak banyo, koku terapisi, masaj, sevdiğin bir müzik, sıcak bir içecek. Küçük ama bilinçli.\n\n"Bunu hak etmiyorum" düşüncesi gelirse: tam tersine. Bu dönemlerde özellikle hak ediyorsun. 🛁',
      },
      {
        title: 'Şeker tuzağı 🌗',
        body: 'İstiyor ama üzüyor. Daha iyi bir alternatif var.',
        detail: 'Yedinci luteal gün. Düşük serotonin şeker isteğini artırıyor — bu gerçek ve normal.\n\nAma şeker geçici çözüm: hızlı yükselir, hızlı düşer, PMS\'i kötüleştirir.\n\nDaha iyi alternatifler: bitter çikolata (%70+), meyve + fındık ezmesi, hurma. Bunlar hem tatmin eder hem serotonini destekler. 🍫',
      },
      {
        title: 'Uyku birinci öncelik 🌗',
        body: 'Bu fazda uyku kalitesi her şeyi etkiliyor. Erken uyu bugün.',
        detail: 'Sekizinci luteal gün. Progesteron uyku örüntüsünü etkileyebilir — uykuya dalmak zorlaşabilir veya sabahları yorgun uyanabilirsin.\n\nÇözüm basit ama güçlü: ekranları erken kapat, oda serin olsun, yatmadan önce magnezyum al.\n\nLuteal fazın geri kalanı uyku kalitesiyle doğru orantılı. Bugün yatırım yap. 😴',
      },
      {
        title: 'Bu geçiyor 🌗',
        body: 'Luteal fazın son düzlüğündesin. Bunu her ay geçiriyorsun.',
        detail: 'Dokuzuncu luteal gün. Belki bu döngü zordu, belki kolaydı. Her ikisi de geçerli.\n\nAma şunu bil: her ay bu noktayı geçtin. Ve her seferinde öte tarafa ulaştın.\n\nKendine bu hafta ne kadar iyi baktın? Küçük adımlar bile sayılır — ve birikir. 💪',
      },
      {
        title: 'Geçişe hazırlan 🌗',
        body: 'Menstrüasyon yaklaşıyor. Kendine alan aç.',
        detail: 'Onuncu luteal gün. Progesteron hızla düşüyor ve menstrüasyon yaklaşıyor.\n\nHassasiyet, yorgunluk veya duygusal yoğunluk artabilir — bu hormonal ve geçici.\n\nBugün ve yarın: planlarını sadeleştir, bol su iç, sıcak yiyecekler ye, erken uyu. Geçişe nazikçe gir. 🌑',
      },
      {
        title: 'Döngü doluyor 🌗',
        body: 'Bu döngüde ne öğrendin? Hangi an en güçlüydün?',
        detail: 'Luteal fazın son günü. Yarın yeni döngü başlayacak.\n\nBu döngüyü bir anlık gözden geçir: Hangi faz güçlü geçti? Hangi gün zordu? Ne işe yaradı?\n\nHer döngü seni biraz daha iyi tanımana yardımcı olur. Sen bu döngünün rehberini yazıyorsun. 🌸',
      },
    ],
    // ── Rotasyon 2 ──────────────────────────────────────────────────────────
    [
      {
        title: 'PMS önleme şimdi başlar 🌗',
        body: 'Şimdi başla: magnezyum, su, şekersiz beslenme. Erken önlem işe yarıyor.',
        detail: 'Luteal faz başladı. PMS belirtileri genellikle fazın ortasında başlar — ama önlem şimdi alınırsa çok daha hafif geçer.\n\nBugünden itibaren: magnezyum takviyesi (200-400mg/gün), şeker tüketimini azalt, su miktarını artır.\n\nBu üç değişiklik PMS şiddetini ciddi ölçüde azaltır. Erken başlamak fark yaratır. 💊',
      },
      {
        title: 'Kompleks karbonhidrat 🌗',
        body: 'Vücut enerji istiyor. Beyaz şeker değil, doğru karbonhidrat ver.',
        detail: 'İkinci luteal gün. Progesteron enerji tüketimini artırır — bu yüzden karbonhidrat isteği normal ve gerçek.\n\nRafine şeker yerine kompleks karbonhidrat seç: tatlı patates, yulaf, kinoa, tam tahıllı ekmek, baklagiller.\n\nBu seçim kan şekerini sabit tutar, ruh halini dengeler ve şeker krizlerini önler. 🍠',
      },
      {
        title: 'Egzersizi dönüştür 🌗',
        body: 'Yoğun egzersiz yerine nazik hareket bu fazda çok daha iyi.',
        detail: 'Üçüncü luteal gün. Yoğun egzersiz bu fazda kortizolü artırabilir ve PMS belirtilerini kötüleştirebilir.\n\nBunun yerine: tempolu yürüyüş, yoga, pilates, yüzme.\n\nBu fazda egzersizin amacı tüketmek değil, desteklemek. Daha az ama daha nazik hareket. 🧘',
      },
      {
        title: 'Alkol bugün düşman 🌗',
        body: 'Bu fazda alkol PMS\'i kötüleştirir. Bugün pas geç.',
        detail: 'Dördüncü luteal gün. Alkol karaciğerin östrojen metabolizmasını bozar ve bu fazda hormonal dengesizliği artırır.\n\nSonuç: daha şiddetli PMS, daha fazla şişkinlik, daha kötü ruh hali, daha zor uyku.\n\nBu hafta alkolü tamamen kesmek mümkün değilse, çok sınırla. Vücudun sana teşekkür edecek. 🚫',
      },
      {
        title: 'B6 vitamini 🌗',
        body: 'Ruh hali dengesi için B6 bu fazda çok önemli.',
        detail: 'Beşinci luteal gün. B6 vitamini serotonin ve dopamin üretiminde kritik rol oynar — eksikliği PMS şiddetini artırır.\n\nB6 kaynakları: tavuk, hindi, ton balığı, nohut, muz, patates, fıstık ezmesi.\n\nTakviye olarak da alabilirsin: günde 50-100mg B6 klinik çalışmalarda PMS\'i azaltıyor. 💊',
      },
      {
        title: 'Sıcak ve pişmiş 🌗',
        body: 'Soğuk, çiğ besinler bu fazda sindirimi zorlaştırır. Sıcak olanı seç.',
        detail: 'Altıncı luteal gün. Progesteron sindirim hızını yavaşlatır — şişkinlik ve gaz sorunlarının nedeni bu.\n\nBu dönemde pişmiş, sıcak besinler çok daha iyi sindirilir. Salata yerine zeytinyağlı sebze, soğuk smoothie yerine sıcak çorba.\n\nProbiyotik de sindirimi destekler: günlük yoğurt veya kefir. 🍲',
      },
      {
        title: 'Kafein kısıtla 🌗',
        body: 'Bu fazda kafein göğüs hassasiyetini ve kaygıyı artırabilir.',
        detail: 'Yedinci luteal gün. Kafein bu fazda iki soruna neden olabilir: fibrokistik göğüs hassasiyeti ve kortizol yükselmesi.\n\nGünde 1 kahveyle sınırla, öğleden sonra tamamen kes.\n\nYeşil çay (daha az kafein, L-theanine içeriyor — sakinleştirici), rooibos, papatya harika alternatifler. ☕',
      },
      {
        title: 'Karaciğer desteği 🌗',
        body: 'Brokoli, lahana, roka — östrojen metabolizması için bugün bunları seç.',
        detail: 'Sekizinci luteal gün. Östrojen karaciğerde parçalanır. Sağlıklı karaciğer = dengeli hormonal döngü.\n\nKaraciğeri destekleyen besinler: brokoli, Brüksel lahanası, lahana, karnabahar, roka.\n\nBu sebzelerin içindeki DIM ve sulforafan östrojeni sağlıklı metabolitlere çevirir. Bu fazda günlük bir porsiyon bunlardan al. 🥦',
      },
      {
        title: 'Uyku ritüeli 🌗',
        body: 'Bu fazda uyku kalitesi PMS\'in tüm belirtilerini etkiliyor.',
        detail: 'Dokuzuncu luteal gün. Uyku bu dönemde her şeyin temeli: ruh hali, enerji, PMS belirtileri — hepsi uyku kalitesiyle bağlantılı.\n\nEkranları yatmadan 1 saat önce kapat. Odayı serin tut. Yatmadan önce magnezyum glisinat al.\n\nBir uyku ritüeli oluştur: aynı saatte yat, aynı saatte kalk. Vücudun ritme ihtiyaç duyuyor. 😴',
      },
      {
        title: 'Detoks desteği 🌗',
        body: 'Vücudun bu dönemde temizlenmeye ihtiyaç duyuyor. Su ve yeşillik.',
        detail: 'Onuncu luteal gün. Östrojen metabolizması ve progesteron düşüşü karaciğeri meşgul ediyor.\n\nBugün: bol su (en az 2 litre), yeşil yapraklı sebzeler, limonlu su, yeşil çay.\n\nTuzlu ve işlenmiş gıdaları azalt — bunlar şişkinliği artırır. Vücudun şu an temizlenmeye yardım isteyebilir. 💧',
      },
      {
        title: 'Son gün stratejisi 🌗',
        body: 'Yarın döngü kapanıyor. Bugün: bol su, erken uyku, hafif beslenme.',
        detail: 'Luteal fazın son günü. Yarın menstrüasyon başlayacak.\n\nBugün için plan: bol su iç, kolay sindirilebilir şeyler ye, saat 22:00\'den önce uyu, sosyal enerji harcama.\n\nBu geçişe kendini hazırla. Yarın kolay olmayabilir — ama bugünün kararları farkı belirler. 🌑',
      },
    ],
  ],
};

// ─── Faz değişimi mesajları — 3 rotasyon ─────────────────────────────────────

const PHASE_CHANGE = {
  follicular: [
    // R0
    {
      title: 'Yarın her şey değişiyor 🌒',
      body: 'Foliküler faz kapıda. Enerji dalgası geliyor.',
      detail: 'Foliküler faz başlıyor. Östrojen yükselmeye başlayacak ve enerji geri dönecek.\n\nYarın için küçük bir plan yapabilirsin: başlamak istediğin bir şey, denemek istediğin bir aktivite, ulaşmak istediğin bir hedef.\n\nFoliküler faz yeni başlangıçların fazı — hazır ol. 🌱',
    },
    // R1
    {
      title: 'Enerji dalgası kapıda 🌒',
      body: 'Yarın foliküler faz. Vücudun sana bir hediye hazırlıyor.',
      detail: 'Yarın foliküler faz başlıyor. Östrojen yükselmeye başlayacak ve birkaç gün içinde bunu enerjinde, ruh halinde ve netliğinde hissedeceksin.\n\nBu geçişi bilinçli karşıla: yarın için küçük bir şey planla, bir hedef belirle, bir bağlantı kur.\n\nEnerji gelince hazır ol. Foliküler faz yeni başlangıçları sever. 🌱',
    },
    // R2
    {
      title: 'Yarın her şey hafifliyor 🌒',
      body: 'Foliküler faz sabah başlıyor. Enerji ve netlik geri geliyor.',
      detail: 'Yarın foliküler faz başlıyor. Vücudun östrojen yükseldikçe enerji, netlik ve motivasyon geri geliyor.\n\nBugün akşam için: iyi bir uyku, bol su, hafif bir akşam yemeği. Yarına güçlü gir.\n\nFoliküler faz için bir liste hazırla: bu fazda yapmak istediğin şeyler. Enerji gelince hazır ol. ⚡',
    },
  ],
  ovulation: [
    // R0
    {
      title: 'Zirve geliyor 🌕',
      body: 'Yarın ovülasyon! Döngünün en güçlü günleri başlıyor.',
      detail: 'Yarın ovülasyon fazı başlıyor. Östrojen ve LH zirveye ulaşacak — bu döngünün en güçlü, en enerjik anı.\n\nÖnemli planların varsa yarın ve sonraki birkaç gün için ayarla: iş görüşmesi, zor konuşma, büyük karar.\n\nVücut zirvede çalışıyor olacak. Sen de onunla zirvede ol. 🌟',
    },
    // R1
    {
      title: 'Zirveye bir adım kaldı 🌕',
      body: 'Yarın ovülasyon. Döngünün en güçlü günleri geliyor.',
      detail: 'Yarın ovülasyon fazı başlıyor. Östrojen ve LH zirveye ulaşacak — güç, özgüven, netlik ve iletişim en yüksek noktada.\n\nBu haftaki önemli görevleri bu döneme planla. Zor konuşmalar, büyük kararlar, görünür olmak — bunlar için tam zaman.\n\nVücut zirvede çalışacak. Sen de onunla aynı seviyede ol. 💪',
    },
    // R2
    {
      title: 'Doruk yakın 🌕',
      body: 'Yarın ovülasyon. Güç ve özgüven zirveye ulaşıyor.',
      detail: 'Yarın ovülasyon fazı başlıyor. Güç, dayanıklılık, özgüven ve iletişim gücü zirveye ulaşacak.\n\nBu haftayı en iyi şekilde planlamak için: önemli görevleri bu döneme al, egzersizi yoğunlaştır, sosyal randevularını bu günlere topla.\n\nZamanlama bir strateji. Ve sen bu stratejiyi öğreniyorsun. 🌟',
    },
  ],
  luteal: [
    // R0
    {
      title: 'İçe dönüş zamanı 🌗',
      body: 'Yarın luteal faz. Vücudun yavaşlamak istiyor — buna izin ver.',
      detail: 'Yarın luteal faz başlıyor. Progesteron yükselecek ve vücudun yavaşlamak, içe dönmek isteyecek.\n\nBuna karşı çıkmak yerine hazırlan: yarın için planlarını sadeleştir, enerjini koruyacak şeyler yap.\n\nOrucu biraz kısaltmayı hatırla: 12-13 saat bu faz için yeterli. 🌿',
    },
    // R1
    {
      title: 'İçe dönüş başlıyor 🌗',
      body: 'Yarın luteal. Progesteron yükseliyor. Planlarını hafiflet.',
      detail: 'Yarın luteal faz başlıyor. Progesteron yükselecek ve ritim değişecek.\n\nYarın için pratik öneri: en az iki gereksiz planı iptal et. Enerji bütçeni koru.\n\nLuteal fazının başında iyi dinlenmek, son günleri çok daha rahat geçirmeni sağlar. 🌿',
    },
    // R2
    {
      title: 'Tempo düşüyor 🌗',
      body: 'Yarın luteal başlıyor. Planlarını sadeleştir, vücuduna alan aç.',
      detail: 'Yarın luteal faz başlıyor. Progesteron yükselirken vücudun daha az enerji üretecek — bu normal ve beklenen.\n\nYarın için pratik öneri: en az iki gereksiz planı iptal et veya ertele. Enerji bütçeni koru.\n\nLuteal fazının başında iyi dinlenmek, son günleri çok daha rahat geçirmeni sağlar. Yatırım bugün başlıyor. 🌿',
    },
  ],
  menstruation: [
    // R0
    {
      title: 'Döngü tamamlanıyor 🌑',
      body: 'Yarın yeni döngü başlıyor. Kendine bu hafta özellikle iyi bak.',
      detail: 'Yarın yeni döngü başlıyor. Menstrüasyon fazında vücudun dinlenmeye ve sıfırlanmaya ihtiyacı var.\n\nYarın için kendine nazik ol. Ağır egzersiz, uzun oruç, yoğun sosyal programlar — bunları ertele.\n\nHer döngü başlangıç — sen her ay yeniden doğuyorsun. 🌸',
    },
    // R1
    {
      title: 'Yeni sayfa açılıyor 🌑',
      body: 'Yarın yeni döngü. Her başlangıç bir fırsat.',
      detail: 'Yarın yeni döngü başlıyor. Bu geçiş hem fiziksel hem sembolik bir sıfırlanma.\n\nYarın için kendine nazik ol: ağır egzersiz, uzun oruç, yoğun sosyal programlar — bunları ertele.\n\nHer döngü bir kapanış ve bir açılış. Sen bu ritmi artık tanıyorsun. 🌙',
    },
    // R2
    {
      title: 'Döngü tamamlandı 🌑',
      body: 'Yarın yeni döngü. Kendine bu hafta en özel bakımı ver.',
      detail: 'Yarın yeni döngü başlıyor. Menstrüasyon fazında vücudun en fazla dinlenme ve beslenme desteğine ihtiyaç duyar.\n\nYarın için hazırlık: sıcak termal yastık, nane veya zencefil çayı, rahat giysiler. Ağır planları ertele.\n\nHer döngü bir kapanış ve bir açılış. Sen bu ritmi artık tanıyorsun — ve bu büyük bir güç. 🌑',
    },
  ],
};

// ─── Export fonksiyonlar ─────────────────────────────────────────────────────

export async function requestNotificationPermissions() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Bloom',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return finalStatus === 'granted';
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

function getPhaseForDay(periodStartDate, cycleLength, targetDate) {
  const start = new Date(periodStartDate);
  start.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((target - start) / (1000 * 60 * 60 * 24));
  const cycleNumber = Math.floor(diffDays / cycleLength);
  const dayInCycle = ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;
  const { menstruationEnd, follicularEnd, ovulationEnd } = getPhaseBoundaries(cycleLength);

  let phase, dayInPhase;
  if (dayInCycle <= menstruationEnd) {
    phase = PHASES['menstruation'];
    dayInPhase = dayInCycle;
  } else if (dayInCycle <= follicularEnd) {
    phase = PHASES['follicular'];
    dayInPhase = dayInCycle - menstruationEnd;
  } else if (dayInCycle <= ovulationEnd) {
    phase = PHASES['ovulation'];
    dayInPhase = dayInCycle - follicularEnd;
  } else {
    phase = PHASES['luteal'];
    dayInPhase = dayInCycle - ovulationEnd;
  }

  return { phase, dayInPhase, cycleNumber };
}

export async function scheduleAllNotifications(periodStartDate, cycleLength = 28) {
  await cancelAllNotifications();

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 60; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + i);

    const { phase, dayInPhase, cycleNumber } = getPhaseForDay(periodStartDate, cycleLength, targetDate);
    const rotation = cycleNumber % 3;
    const msgs = MORNING[phase.id][rotation];
    const msg = msgs[Math.min(dayInPhase - 1, msgs.length - 1)];

    // Sabah 08:00
    const morningTrigger = new Date(targetDate);
    morningTrigger.setHours(8, 0, 0, 0);

    if (morningTrigger > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: msg.title,
          body: msg.body,
          sound: true,
          data: { detailTitle: msg.title, detailText: msg.detail },
        },
        trigger: morningTrigger,
      });
    }

    // Akşam 20:00 — faz değişimi
    const tomorrow = new Date(targetDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const { phase: nextPhase, cycleNumber: nextCycleNumber } = getPhaseForDay(periodStartDate, cycleLength, tomorrow);

    if (nextPhase.id !== phase.id) {
      const nextRotation = nextCycleNumber % 3;
      const changeMsg = PHASE_CHANGE[nextPhase.id]?.[nextRotation];
      const eveningTrigger = new Date(targetDate);
      eveningTrigger.setHours(20, 0, 0, 0);

      if (eveningTrigger > now && changeMsg) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: changeMsg.title,
            body: changeMsg.body,
            sound: true,
            data: { detailTitle: changeMsg.title, detailText: changeMsg.detail },
          },
          trigger: eveningTrigger,
        });
      }
    }
  }
}
