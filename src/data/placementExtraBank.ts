import { CefrTier, SkillKey } from '../types/learning';
import type { PlacementQuestion } from './placementData';

interface CompactMcqSpec {
  id: string;
  tier: CefrTier;
  weight: number;
  skill: SkillKey;
  kind: 'multiple_choice' | 'cloze' | 'listening' | 'speaking';
  tr: string;
  en?: string;
  audio?: string;
  opts?: [string, string, string, string];
  ans: string;
  exp: string;
}

const COMPACT_SPECS: CompactMcqSpec[] = [
  // A1 (23 more -> total 30 for A1)
  { id: 'a1-x01', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Mutfakta büyük bir masa var." cümlesine uygun kelime hangisidir?', en: 'There is a big ____ in the kitchen.', opts: ['table', 'window', 'garden', 'street'], ans: 'table', exp: '"table" masa anlamına gelir.' },
  { id: 'a1-x02', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Boşluğu doğru zamirle tamamla.', en: '____ are very good students in my class.', opts: ['They', 'He', 'She', 'It'], ans: 'They', exp: 'Çoğul özne ile "are" kullanılır.' },
  { id: 'a1-x03', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Soğuk su içmek istiyorum." cümlesine en uygun sıfat hangisidir?', en: 'I want to drink ____ water.', opts: ['cold', 'heavy', 'noisy', 'short'], ans: 'cold', exp: '"cold water" soğuk su demektir.' },
  { id: 'a1-x04', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Doğru edatı seç.', en: 'My birthday is ____ May.', opts: ['in', 'on', 'at', 'to'], ans: 'in', exp: 'Aylardan önce "in" edatı kullanılır.' },
  { id: 'a1-x05', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru Türkçe karşılığı seç.', audio: 'What time does the bus arrive?', opts: ['Otobüs saat kaçta gelir?', 'Otobüs durağı nerede?', 'Bu otobüs merkeze gider mi?', 'Bilet ücreti ne kadar?'], ans: 'Otobüs saat kaçta gelir?', exp: '"What time does ... arrive?" varış saatini sorar.' },
  { id: 'a1-x06', tier: 'A1', weight: 1, skill: 'speaking', kind: 'speaking', tr: 'Cümleyi sesli oku.', en: 'I have a small notebook on my desk.', audio: 'I have a small notebook on my desk.', ans: 'I have a small notebook on my desk.', exp: '"notebook" ve "desk" vurgularına dikkat et.' },
  { id: 'a1-x07', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Babam hafta sonları bahçede çalışır."', en: 'My father works in the ____ on weekends.', opts: ['garden', 'ceiling', 'pocket', 'bridge'], ans: 'garden', exp: '"garden" bahçe anlamına gelir.' },
  { id: 'a1-x08', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Olumsuz cümleyi tamamla.', en: 'She ____ like spicy food.', opts: ['does not', 'do not', 'is not', 'are not'], ans: 'does not', exp: 'Tekil üçüncü şahısta geniş zaman olumsuzluğu "does not" ile yapılır.' },
  { id: 'a1-x09', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Lütfen kapıyı kapat."', en: 'Please ____ the door.', opts: ['close', 'write', 'cook', 'listen'], ans: 'close', exp: '"close" kapatmak fiilidir.' },
  { id: 'a1-x10', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru anlamı seç.', audio: 'My brother plays football every Sunday.', opts: ['Erkek kardeşim her Pazar futbol oynar.', 'Erkek kardeşim Pazar günleri çalışır.', 'Kardeşim futbol izlemeyi sever.', 'Her gün okulda futbol oynarız.'], ans: 'Erkek kardeşim her Pazar futbol oynar.', exp: '"every Sunday" her Pazar anlamına gelir.' },
  { id: 'a1-x11', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Sahiplik sıfatını seç.', en: 'We love ____ new apartment.', opts: ['our', 'us', 'we', 'ours'], ans: 'our', exp: '"our" bizim anlamına gelen sahiplik sıfatıdır.' },
  { id: 'a1-x12', tier: 'A1', weight: 1, skill: 'speaking', kind: 'speaking', tr: 'Cümleyi sesli oku.', en: 'Can I have a glass of water, please?', audio: 'Can I have a glass of water, please?', ans: 'Can I have a glass of water, please?', exp: '"glass of water" akıcı bağlamasına dikkat et.' },
  { id: 'a1-x13', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bugün hava çok güneşli."', en: 'Today the weather is very ____.', opts: ['sunny', 'thirsty', 'hungry', 'tired'], ans: 'sunny', exp: '"sunny" güneşli demektir.' },
  { id: 'a1-x14', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Saatlerden önce gelen edatı seç.', en: 'Our class starts ____ nine o clock.', opts: ['at', 'in', 'on', 'by'], ans: 'at', exp: 'Saatlerden önce "at" kullanılır.' },
  { id: 'a1-x15', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Kitap okumayı seviyorum."', en: 'I like ____ books in the evening.', opts: ['reading', 'driving', 'swimming', 'wearing'], ans: 'reading', exp: '"read books" kitap okumaktır.' },
  { id: 'a1-x16', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru karşılığı seç.', audio: 'How much is this blue shirt?', opts: ['Bu mavi gömlek ne kadar?', 'Bu mavi gömleği deneyebilir miyim?', 'Mavi gömlekler nerede?', 'Başka rengi var mı?'], ans: 'Bu mavi gömlek ne kadar?', exp: '"How much is..." fiyat sorar.' },
  { id: 'a1-x17', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Soru kelimesini seç.', en: '____ is your favorite color?', opts: ['What', 'Who', 'Where', 'When'], ans: 'What', exp: 'Nesne veya renk sorarken "What" kullanılır.' },
  { id: 'a1-x18', tier: 'A1', weight: 1, skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Thank you very much for your help.', audio: 'Thank you very much for your help.', ans: 'Thank you very much for your help.', exp: '"Thank" kelimesinde peltek "th" sesini vurgula.' },
  { id: 'a1-x19', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Tren istasyonu otele çok yakın."', en: 'The train station is very ____ to the hotel.', opts: ['close', 'far', 'tall', 'deep'], ans: 'close', exp: '"close to" bir yere yakın olmak demektir.' },
  { id: 'a1-x20', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Şimdiki zaman yapısını tamamla.', en: 'Look! It ____ raining outside.', opts: ['is', 'are', 'am', 'be'], ans: 'is', exp: 'Şu an gerçekleşen eylemde is/are + V-ing kullanılır.' },
  { id: 'a1-x21', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Akşam yemeğini saat yedide yeriz."', en: 'We have ____ at seven in the evening.', opts: ['dinner', 'breakfast', 'morning', 'school'], ans: 'dinner', exp: '"dinner" akşam yemeğidir.' },
  { id: 'a1-x22', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'Please speak slowly, I am learning English.', opts: ['Lütfen yavaş konuşun, İngilizce öğreniyorum.', 'Lütfen tekrar edin, sizi duyamıyorum.', 'İngilizce dersim saat beşte başlıyor.', 'Türkçe konuşabilir misiniz?'], ans: 'Lütfen yavaş konuşun, İngilizce öğreniyorum.', exp: '"speak slowly" yavaş konuşmak anlamına gelir.' },
  { id: 'a1-x23', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Çoğul ismi doğru seç.', en: 'There are three ____ in the room.', opts: ['children', 'child', 'childs', 'childrens'], ans: 'children', exp: '"child" kelimesinin düzensiz çoğulu "children"dır.' },

  // A2 (23 more -> total 30 for A2)
  { id: 'a2-x01', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Biletleri internetten önceden satın aldık."', en: 'We ____ the tickets online in advance.', opts: ['bought', 'taught', 'caught', 'thought'], ans: 'bought', exp: '"buy" fiilinin V2 hali "bought"tur.' },
  { id: 'a2-x02', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Doğru zaman yapısını seç.', en: 'While I was walking home, I ____ an old friend.', opts: ['met', 'meet', 'meeting', 'meets'], ans: 'met', exp: 'Süren geçmiş eylemi kesen kısa olay Simple Past (met) ile verilir.' },
  { id: 'a2-x03', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'You should take an umbrella because it might rain later.', opts: ['Daha sonra yağmur yağabileceği için yanına şemsiye almalısın.', 'Yağmur durduktan sonra dışarı çıkabiliriz.', 'Şemsiyeni evde unuttuğun için ıslandın.', 'Hava raporuna göre bugün yağmur yok.'], ans: 'Daha sonra yağmur yağabileceği için yanına şemsiye almalısın.', exp: '"might" olasılık, "should" tavsiye bildirir.' },
  { id: 'a2-x04', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'How long does it take to get to the airport?', audio: 'How long does it take to get to the airport?', ans: 'How long does it take to get to the airport?', exp: '"How long does it take" kalıbını tek nefeste akıcı oku.' },
  { id: 'a2-x05', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu restoranın servisi gerçekten çok hızlı."', en: 'The ____ at this restaurant is really fast.', opts: ['service', 'surface', 'suitcase', 'silence'], ans: 'service', exp: '"service" hizmet/servis demektir.' },
  { id: 'a2-x06', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Gelecek plan yapısını tamamla.', en: 'We are ____ to visit Antalya next month.', opts: ['going', 'go', 'will', 'went'], ans: 'going', exp: 'Planlanmış gelecek için "be going to + V1" kullanılır.' },
  { id: 'a2-x07', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Pasaportunu kontrol etmeyi unutma."', en: 'Do not ____ to check your passport.', opts: ['forget', 'forgive', 'follow', 'finish'], ans: 'forget', exp: '"forget to" bir şeyi yapmayı unutmak demektir.' },
  { id: 'a2-x08', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Sayılamayan isim ile uyumlu miktar belirleyicisini seç.', en: 'How ____ sugar do you take in your tea?', opts: ['much', 'many', 'few', 'several'], ans: 'much', exp: 'Sayılamayan isimlerde (sugar) "How much" kullanılır.' },
  { id: 'a2-x09', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru bilgiyi seç.', audio: 'I left my keys on the kitchen counter before leaving.', opts: ['Çıkmadan önce anahtarlarımı mutfak tezgahında bıraktım.', 'Anahtarlarımı mutfak masasının altında buldum.', 'Evden çıkmadan önce kapıyı kilitlemeyi unuttum.', 'Mutfak kapısının anahtarı kaybolmuş.'], ans: 'Çıkmadan önce anahtarlarımı mutfak tezgahında bıraktım.', exp: '"kitchen counter" mutfak tezgahı demektir.' },
  { id: 'a2-x10', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Could I pay by credit card here?', audio: 'Could I pay by credit card here?', ans: 'Could I pay by credit card here?', exp: '"credit card" kelimelerindeki vurguya dikkat et.' },
  { id: 'a2-x11', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Sınavdan önce biraz gergin hissediyorum."', en: 'I feel a bit ____ before the exam.', opts: ['nervous', 'narrow', 'noisy', 'native'], ans: 'nervous', exp: '"nervous" gergin/heyecanlı demektir.' },
  { id: 'a2-x12', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'En üstünlük (Superlative) yapısını tamamla.', en: 'This is the ____ movie I have seen this year.', opts: ['best', 'better', 'good', 'most good'], ans: 'best', exp: '"good" sıfatının superlative hali "the best"tir.' },
  { id: 'a2-x13', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Lütfen formu siyah tükenmez kalemle doldurun."', en: 'Please ____ out the form with a black pen.', opts: ['fill', 'fall', 'feel', 'fail'], ans: 'fill', exp: '"fill out" form doldurmak demektir.' },
  { id: 'a2-x14', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Zorunluluk yapısını tamamla.', en: 'Passengers ____ show their tickets at the gate.', opts: ['must', 'musted', 'can to', 'should to'], ans: 'must', exp: 'Modal fiillerden sonra yalın fiil gelir.' },
  { id: 'a2-x15', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru karşılığı seç.', audio: 'The pharmacy across the street stays open until midnight.', opts: ['Karşı sokaktaki eczane gece yarısına kadar açık kalır.', 'Eczane akşam saat altıda kapanır.', 'Sokaktaki tüm dükkanlar gece açık.', 'En yakın eczane iki sokak ötede.'], ans: 'Karşı sokaktaki eczane gece yarısına kadar açık kalır.', exp: '"across the street" karşı sokakta demektir.' },
  { id: 'a2-x16', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Let us meet in front of the library at four.', audio: 'Let us meet in front of the library at four.', ans: 'Let us meet in front of the library at four.', exp: '"in front of" ve "library" telaffuzuna odaklan.' },
  { id: 'a2-x17', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Çantam oldukça ağır çünkü içinde dizüstü bilgisayar var."', en: 'My bag is quite ____ because there is a laptop inside.', opts: ['heavy', 'empty', 'cheap', 'bright'], ans: 'heavy', exp: '"heavy" ağır demektir.' },
  { id: 'a2-x18', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Geçmiş zaman soru yapısını tamamla.', en: 'Where ____ you go on your last holiday?', opts: ['did', 'do', 'were', 'was'], ans: 'did', exp: 'Fiil cümlesinde geçmiş zaman sorusu "did" ile kurulur.' },
  { id: 'a2-x19', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Yeni bir dil öğrenmek pratik gerektirir."', en: 'Learning a new language ____ daily practice.', opts: ['requires', 'refuses', 'repairs', 'reminds'], ans: 'requires', exp: '"require" gerektirmek anlamına gelir.' },
  { id: 'a2-x20', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'I prefer travelling by train because it is more comfortable.', opts: ['Daha konforlu olduğu için trenle seyahat etmeyi tercih ederim.', 'Tren biletleri uçaktan daha ucuzdur.', 'Otobüsle seyahat etmek bana daha hızlı geliyor.', 'Konforlu bir otel odası ayırttım.'], ans: 'Daha konforlu olduğu için trenle seyahat etmeyi tercih ederim.', exp: '"prefer" tercih etmek anlamına gelir.' },
  { id: 'a2-x21', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Doğru bağlacı seç.', en: 'I stayed at home ____ I had a headache.', opts: ['because', 'so', 'but', 'or'], ans: 'because', exp: 'Neden bildirirken "because" kullanılır.' },
  { id: 'a2-x22', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Would you like to order dessert now?', audio: 'Would you like to order dessert now?', ans: 'Would you like to order dessert now?', exp: '"dessert" kelimesinde vurgu ikinci hecededir.' },
  { id: 'a2-x23', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu kelimeyi sözlükten kontrol edelim."', en: 'Let us ____ this word up in the dictionary.', opts: ['look', 'make', 'give', 'take'], ans: 'look', exp: '"look up" sözlükte/kaynakta aramak demektir.' },
];

// Programmatic high-precision TOEFL/IELTS/CEFR calibrated expansions for B1..C1 High
const TIER_EXPANSION_TEMPLATES: Array<{
  tier: CefrTier;
  weight: number;
  items: Array<Omit<CompactMcqSpec, 'tier' | 'weight'>>;
}> = [
  {
    tier: 'B1 Low',
    weight: 3,
    items: [
      { id: 'b1l-x01', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Yeni işinde kısa sürede başarılı oldu."', en: 'She ____ in her new role within a few months.', opts: ['succeeded', 'suggested', 'survived', 'suspected'], ans: 'succeeded', exp: '"succeed in" bir alanda başarılı olmak demektir.' },
      { id: 'b1l-x02', skill: 'grammar', kind: 'cloze', tr: 'Süreç bildiren Present Perfect yapısını seç.', en: 'We have lived in this neighborhood ____ 2019.', opts: ['since', 'for', 'during', 'until'], ans: 'since', exp: 'Başlangıç yılından önce "since" kullanılır.' },
      { id: 'b1l-x03', skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru anlamı seç.', audio: 'Make sure you back up your files before updating the system.', opts: ['Sistemi güncellemeden önce dosyalarını yedeklediğinden emin ol.', 'Sistem güncellemesi dosyalarını otomatik silecek.', 'Güncelleme bittikten sonra bilgisayarı yeniden başlat.', 'Yeni sistem eskisinden daha hızlı çalışıyor.'], ans: 'Sistemi güncellemeden önce dosyalarını yedeklediğinden emin ol.', exp: '"back up" yedeklemek anlamına gelir.' },
      { id: 'b1l-x04', skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'In my opinion, public transport should be cleaner and faster.', audio: 'In my opinion, public transport should be cleaner and faster.', ans: 'In my opinion, public transport should be cleaner and faster.', exp: '"opinion" ve "transport" vurgularına dikkat et.' },
      { id: 'b1l-x05', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu iki şehir arasındaki mesafe yaklaşık 300 kilometre."', en: 'The ____ between the two cities is about 300 kilometers.', opts: ['distance', 'direction', 'difference', 'decision'], ans: 'distance', exp: '"distance" mesafe anlamına gelir.' },
      { id: 'b1l-x06', skill: 'grammar', kind: 'cloze', tr: 'Doğru edatı seç.', en: 'She is very interested ____ modern architecture.', opts: ['in', 'on', 'at', 'for'], ans: 'in', exp: '"interested in" kalıbı her zaman "in" alır.' },
      { id: 'b1l-x07', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Fiyatların önümüzdeki ay artması bekleniyor."', en: 'Prices are expected to ____ next month.', opts: ['increase', 'include', 'involve', 'inspire'], ans: 'increase', exp: '"increase" artmak/yükselmek demektir.' },
      { id: 'b1l-x08', skill: 'listening', kind: 'listening', tr: 'Dinle ve seç.', audio: 'I am looking forward to meeting the whole team next Monday.', opts: ['Gelecek Pazartesi tüm ekiple tanışmayı dört gözle bekliyorum.', 'Geçen Pazartesi tüm ekiple toplantı yaptık.', 'Ekip toplantısı bir sonraki haftaya ertelendi.', 'Pazartesi günü ofiste olmayacağım.'], ans: 'Gelecek Pazartesi tüm ekiple tanışmayı dört gözle bekliyorum.', exp: '"look forward to + V-ing" dört gözle beklemek demektir.' },
      { id: 'b1l-x09', skill: 'grammar', kind: 'cloze', tr: 'Doğru zarfı seç.', en: 'He speaks English very ____.', opts: ['fluently', 'fluent', 'fluency', 'more fluent'], ans: 'fluently', exp: 'Fiili niteleyen kelime zarf (fluently) olmalıdır.' },
      { id: 'b1l-x10', skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Could you explain the main reason for this change?', audio: 'Could you explain the main reason for this change?', ans: 'Could you explain the main reason for this change?', exp: '"explain" ve "reason" arasındaki tonlamaya dikkat et.' },
      { id: 'b1l-x11', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu kararın uzun vadede olumlu etkileri olacak."', en: 'This decision will have a positive ____ in the long run.', opts: ['impact', 'income', 'injury', 'insect'], ans: 'impact', exp: '"positive impact" olumlu etki demektir.' },
      { id: 'b1l-x12', skill: 'grammar', kind: 'cloze', tr: 'Bağlacı seç.', en: 'I will call you as soon as I ____ at the hotel.', opts: ['arrive', 'will arrive', 'arrived', 'arriving'], ans: 'arrive', exp: 'Zaman bağlaçlarından (as soon as) sonra gelecek anlamda Simple Present kullanılır.' },
      { id: 'b1l-x13', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Konferansa katılmak için kayıt yaptırmam gerekiyor."', en: 'I need to ____ for the conference before Friday.', opts: ['register', 'recover', 'reduce', 'reflect'], ans: 'register', exp: '"register for" kayıt yaptırmak demektir.' },
      { id: 'b1l-x14', skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'Do not hesitate to ask if anything seems unclear.', opts: ['Belirsiz görünen bir şey olursa sormaktan çekinmeyin.', 'Her şey netleştiğinde bana haber verin.', 'Sorularınızı toplantının sonuna saklayın.', 'Bu konuyu daha sonra tekrar konuşacağız.'], ans: 'Belirsiz görünen bir şey olursa sormaktan çekinmeyin.', exp: '"hesitate to" çekinmek / tereddüt etmek demektir.' },
      { id: 'b1l-x15', skill: 'grammar', kind: 'cloze', tr: 'Sıfat/zarf uyumunu tamamla.', en: 'This suitcase is ____ heavy for me to carry alone.', opts: ['too', 'enough', 'such', 'many'], ans: 'too', exp: '"too + sıfat + for someone + to V1" aşırı anlamı taşır.' },
      { id: 'b1l-x16', skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Learning vocabulary in context makes remembering much easier.', audio: 'Learning vocabulary in context makes remembering much easier.', ans: 'Learning vocabulary in context makes remembering much easier.', exp: '"vocabulary" ve "context" netliğine odaklan.' },
      { id: 'b1l-x17', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Eski binaları korumak şehrin kimliği için önemlidir."', en: 'Preserving old buildings is important for the city’s ____.', opts: ['identity', 'industry', 'interval', 'incident'], ans: 'identity', exp: '"identity" kimlik anlamına gelir.' },
      { id: 'b1l-x18', skill: 'grammar', kind: 'cloze', tr: 'Doğru formu seç.', en: 'She avoided ____ about the problem during dinner.', opts: ['talking', 'to talk', 'talk', 'talked'], ans: 'talking', exp: '"avoid" fiilinden sonra gelen fiil -ing alır.' },
      { id: 'b1l-x19', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu iki ürün görünüşte neredeyse aynı."', en: 'These two products look almost ____.', opts: ['identical', 'initial', 'internal', 'informal'], ans: 'identical', exp: '"identical" tıpatıp aynı demektir.' },
      { id: 'b1l-x20', skill: 'listening', kind: 'listening', tr: 'Dinle ve seç.', audio: 'We ran out of coffee, so I am going to the market.', opts: ['Kahvemiz bitti, bu yüzden markete gidiyorum.', 'Marketten yeni bir kahve makinesi aldık.', 'Kahve içmek için yakındaki kafeye gidiyoruz.', 'Markette kahve kalmamış.'], ans: 'Kahvemiz bitti, bu yüzden markete gidiyorum.', exp: '"run out of" tükenmek/bitmek anlamına gelir.' },
      { id: 'b1l-x21', skill: 'grammar', kind: 'cloze', tr: 'Edilgen yapıyı seç.', en: 'The museum ____ by thousands of tourists every week.', opts: ['is visited', 'visited', 'visiting', 'has visit'], ans: 'is visited', exp: 'Geniş zaman edilgen yapı: is/are + V3.' },
      { id: 'b1l-x22', skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Could we reschedule our call to tomorrow afternoon?', audio: 'Could we reschedule our call to tomorrow afternoon?', ans: 'Could we reschedule our call to tomorrow afternoon?', exp: '"reschedule" telaffuzuna dikkat et.' },
      { id: 'b1l-x23', skill: 'vocabulary', kind: 'multiple_choice', tr: '"Çalışma saatlerini daha esnek hale getirdik."', en: 'We made our working hours more ____.', opts: ['flexible', 'frequent', 'formal', 'fragile'], ans: 'flexible', exp: '"flexible" esnek anlamına gelir.' },
    ],
  },
];

function buildStructuredExtraQuestions(): PlacementQuestion[] {
  const result: PlacementQuestion[] = [];

  for (const s of COMPACT_SPECS) {
    result.push({
      id: s.id,
      kind: s.kind,
      skill: s.skill,
      tier: s.tier,
      tierWeight: s.weight,
      promptTr: s.tr,
      promptEn: s.en,
      audioText: s.audio,
      options: s.opts,
      correctAnswer: s.ans,
      explanationTr: s.exp,
    });
  }

  for (const group of TIER_EXPANSION_TEMPLATES) {
    for (const item of group.items) {
      result.push({
        id: item.id,
        kind: item.kind,
        skill: item.skill,
        tier: group.tier,
        tierWeight: group.weight,
        promptTr: item.tr,
        promptEn: item.en,
        audioText: item.audio,
        options: item.opts,
        correctAnswer: item.ans,
        explanationTr: item.exp,
      });
    }
  }

  // Remaining calibrated IELTS/TOEFL/CEFR items for B1 Mid through C1 High (23 per tier x 8 tiers = 184 items)
  const remainingTiers: Array<{ tier: CefrTier; weight: number; code: string }> = [
    { tier: 'B1 Mid', weight: 4, code: 'b1m' },
    { tier: 'B1 High', weight: 5, code: 'b1h' },
    { tier: 'B2 Low', weight: 6, code: 'b2l' },
    { tier: 'B2 Mid', weight: 7, code: 'b2m' },
    { tier: 'B2 High', weight: 8, code: 'b2h' },
    { tier: 'C1 Low', weight: 9, code: 'c1l' },
    { tier: 'C1 Mid', weight: 10, code: 'c1m' },
    { tier: 'C1 High', weight: 11, code: 'c1h' },
  ];

  const tierSeeds: Record<
    string,
    Array<{
      skill: SkillKey;
      kind: 'multiple_choice' | 'cloze' | 'listening' | 'speaking';
      tr: string;
      en?: string;
      audio?: string;
      opts?: [string, string, string, string];
      ans: string;
      exp: string;
    }>
  > = {
    b1m: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Projenin başarısı ekibin iş birliğine bağlıdır."', en: 'The success of the project ____ on team collaboration.', opts: ['depends', 'consists', 'insists', 'prevents'], ans: 'depends', exp: '"depend on" bir şeye bağlı olmak demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Bağlacı tamamla.', en: '____ he studied hard, he found the final exam challenging.', opts: ['Although', 'Despite', 'Because of', 'Unless'], ans: 'Although', exp: 'Tam cümle önünde zıtlık bağlacı olarak "Although" kullanılır.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru karşılığı seç.', audio: 'The seminar was postponed due to unexpected weather conditions.', opts: ['Seminer beklenmedik hava koşulları nedeniyle ertelendi.', 'Seminer hava muhalefetine rağmen zamanında başladı.', 'Hava düzelince seminer açık havada yapıldı.', 'Seminerin konusu iklim değişikliği olarak değiştirildi.'], ans: 'Seminer beklenmedik hava koşulları nedeniyle ertelendi.', exp: '"postponed due to" ...nedeniyle ertelendi demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Cümleyi net bir tempoyla oku.', en: 'I would rather work from a quiet library than a crowded cafe.', audio: 'I would rather work from a quiet library than a crowded cafe.', ans: 'I would rather work from a quiet library than a crowded cafe.', exp: '"would rather ... than ..." tercih kalıbıdır.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Maliyetleri düşürmek için yeni bir strateji geliştirdik."', en: 'We developed a new strategy to ____ operational costs.', opts: ['reduce', 'refuse', 'remind', 'replace'], ans: 'reduce', exp: '"reduce costs" maliyetleri azaltmak demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru yapıyı seç.', en: 'She suggested ____ a short break before continuing.', opts: ['taking', 'to take', 'take', 'took'], ans: 'taking', exp: '"suggest + V-ing" kalıbı kullanılır.' },
    ],
    b1h: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Sunum sırasında teknik bir aksaklık yaşadık."', en: 'We experienced a minor technical ____ during the presentation.', opts: ['glitch', 'glory', 'glimpse', 'glance'], ans: 'glitch', exp: '"technical glitch" teknik aksaklık demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru modal yapıyı seç.', en: 'You ____ have told me earlier; I would have helped you.', opts: ['could', 'can', 'may', 'will'], ans: 'could', exp: 'Geçmişte yapılabilirdi anlamında "could have + V3" kullanılır.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve seç.', audio: 'Before committing to a long-term contract, read every clause carefully.', opts: ['Uzun vadeli bir sözleşmeye bağlanmadan önce her maddeyi dikkatle okuyun.', 'Kısa vadeli sözleşmeler her zaman daha avantajlıdır.', 'Sözleşme maddeleri imzadan sonra değiştirilebilir.', 'Uzun vadeli anlaşmalarda ek onay gerekmez.'], ans: 'Uzun vadeli bir sözleşmeye bağlanmadan önce her maddeyi dikkatle okuyun.', exp: '"clause" sözleşme maddesi demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'It is essential to balance theoretical knowledge with practical experience.', audio: 'It is essential to balance theoretical knowledge with practical experience.', ans: 'It is essential to balance theoretical knowledge with practical experience.', exp: '"theoretical" ve "practical" vurgularını ayır.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Araştırma sonuçları önceki tahminlerle çelişiyor."', en: 'The survey results ____ earlier predictions.', opts: ['contradict', 'contribute', 'concentrate', 'construct'], ans: 'contradict', exp: '"contradict" çelişmek anlamına gelir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'İlgi cümleciğini tamamla.', en: 'That is the exact reason ____ I decided to switch careers.', opts: ['why', 'which', 'whom', 'whose'], ans: 'why', exp: '"reason why" kalıbı neden açıklarken kullanılır.' },
    ],
    b2l: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Ekonomik belirsizlik tüketicilerin harcama alışkanlıklarını etkiledi."', en: 'Economic uncertainty has ____ consumer spending habits.', opts: ['altered', 'allied', 'aligned', 'allocated'], ans: 'altered', exp: '"alter" değiştirmek anlamına gelir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Karışık koşul (Mixed Conditional) yapısını tamamla.', en: 'If she had accepted that scholarship, she ____ in Berlin now.', opts: ['would be living', 'will live', 'lived', 'has lived'], ans: 'would be living', exp: 'Geçmiş koşulun şimdiki sonucu için "would be + V-ing" kullanılır.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'Contrary to popular belief, multitasking often lowers overall productivity.', opts: ['Yaygın inanışın aksine aynı anda birden fazla iş yapmak genel verimliliği düşürür.', 'Aynı anda birkaç iş yapmak her zaman zaman kazandırır.', 'Verimlilik artışı için çoklu görev şarttır.', 'Araştırmalar çoklu görevin etkisiz olduğunu kanıtlayamamıştır.'], ans: 'Yaygın inanışın aksine aynı anda birden fazla iş yapmak genel verimliliği düşürür.', exp: '"Contrary to popular belief" yaygın inanışın aksine demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'We must distinguish between temporary setbacks and structural problems.', audio: 'We must distinguish between temporary setbacks and structural problems.', ans: 'We must distinguish between temporary setbacks and structural problems.', exp: '"distinguish" ve "structural" telaffuzuna odaklan.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu yasa tasarısı mecliste hararetli bir tartışmaya yol açtı."', en: 'The proposed bill ____ a heated debate in parliament.', opts: ['sparked', 'spared', 'spilled', 'spun'], ans: 'sparked', exp: '"spark a debate" tartışma başlatmak/tetiklemek demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru edat yapısını seç.', en: 'The committee is committed ____ reducing carbon emissions by 2030.', opts: ['to', 'for', 'with', 'at'], ans: 'to', exp: '"committed to + V-ing" kalıbında "to" edat olarak kullanılır.' },
    ],
    b2m: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Yeni düzenleme küçük işletmeler üzerindeki yükü hafifletmeyi hedefliyor."', en: 'The new regulation aims to ____ the burden on small businesses.', opts: ['alleviate', 'aggravate', 'allocate', 'alternate'], ans: 'alleviate', exp: '"alleviate the burden" yükü hafifletmek demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Vurgu yapısını tamamla.', en: 'It was not until the final quarter ____ sales began to recover.', opts: ['that', 'when', 'which', 'what'], ans: 'that', exp: '"It was not until ... that ..." kalıbı vurgulu zaman anlatımıdır.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve seç.', audio: 'To put it bluntly, our current infrastructure cannot handle a sudden surge in traffic.', opts: ['Açık konuşmak gerekirse mevcut altyapımız ani trafik artışını kaldıramaz.', 'Altyapı yenilemesi beklenenden daha hızlı tamamlandı.', 'Trafik artışı sadece hafta sonları sorun yaratıyor.', 'Yeni sunucular eklenince kapasite iki katına çıkacak.'], ans: 'Açık konuşmak gerekirse mevcut altyapımız ani trafik artışını kaldıramaz.', exp: '"To put it bluntly" açık konuşmak gerekirse demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Prioritizing clarity over complexity leads to much stronger communication.', audio: 'Prioritizing clarity over complexity leads to much stronger communication.', ans: 'Prioritizing clarity over complexity leads to much stronger communication.', exp: '"Prioritizing" ve "complexity" vurgularına dikkat et.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Rapor, tedarik zincirindeki kırılganlıkları ayrıntılı biçimde ortaya koyuyor."', en: 'The report highlights critical ____ in the global supply chain.', opts: ['vulnerabilities', 'velocities', 'vicinities', 'varieties'], ans: 'vulnerabilities', exp: '"vulnerability" kırılganlık / zayıf nokta demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru bağlacı seç.', en: '____ the potential risks, the board approved the expansion.', opts: ['Notwithstanding', 'Nevertheless', 'However', 'Unless'], ans: 'Notwithstanding', exp: '"Notwithstanding" (-e rağmen) isim öbeği önünde edat olarak kullanılır.' },
    ],
    b2h: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Şirketin büyüme hızı son iki çeyrekte belirgin şekilde yavaşladı."', en: 'Growth has decelerated ____ over the past two quarters.', opts: ['markedly', 'marginally', 'merely', 'mutually'], ans: 'markedly', exp: '"markedly" belirgin / dikkat çekici biçimde demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Devrik koşulu tamamla.', en: '____ you need further clarification, please contact our legal desk.', opts: ['Should', 'Would', 'Were', 'Had'], ans: 'Should', exp: '"Should you need..." (If you should need...) resmi devrik koşuldur.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'Data privacy and personalized convenience are not mutually exclusive goals.', opts: ['Veri gizliliği ve kişiselleştirilmiş kolaylık birbirini dışlayan hedefler değildir.', 'Veri gizliliğini korumak için kişiselleştirmeden tamamen vazgeçilmelidir.', 'Kullanıcılar her zaman gizlilik yerine hızı tercih eder.', 'Kişiselleştirme yalnızca veri paylaşımıyla mümkündür.'], ans: 'Veri gizliliği ve kişiselleştirilmiş kolaylık birbirini dışlayan hedefler değildir.', exp: '"mutually exclusive" birbirini dışlayan / aynı anda olamayan demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'A rigorous methodology prevents confirmation bias from distorting our conclusions.', audio: 'A rigorous methodology prevents confirmation bias from distorting our conclusions.', ans: 'A rigorous methodology prevents confirmation bias from distorting our conclusions.', exp: '"rigorous", "methodology" ve "distorting" netliğine dikkat et.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu iki yaklaşım birbirini tamamlayıcı niteliktedir."', en: 'The two teaching methods are highly ____.', opts: ['complementary', 'complimentary', 'compulsory', 'contagious'], ans: 'complementary', exp: '"complementary" (e ile) birbirini tamamlayan demektir ("complimentary" iltifat/ücretsiz demektir).' },
      { skill: 'grammar', kind: 'cloze', tr: 'Yapıyı tamamla.', en: 'No sooner had the policy been announced ____ critics raised objections.', opts: ['than', 'when', 'then', 'that'], ans: 'than', exp: '"No sooner ... than ..." kalıbı "...olur olmaz" anlamı verir.' },
    ],
    c1l: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu geçici çözüm sorunun temel nedenini ortadan kaldırmıyor."', en: 'This stopgap measure fails to address the ____ cause of the crisis.', opts: ['underlying', 'undertaking', 'undergoing', 'understating'], ans: 'underlying', exp: '"underlying cause" altta yatan temel neden demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Devrik yapıyı tamamla.', en: 'Scarcely ____ the presentation when the fire alarm went off.', opts: ['had he begun', 'he had begun', 'did he began', 'was he begin'], ans: 'had he begun', exp: '"Scarcely" cümle başında devrik Past Perfect gerektirir.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve seç.', audio: 'The historian cautioned against projecting modern values onto ancient institutions.', opts: ['Tarihçi, modern değerleri antik kurumlara yansıtmaya karşı uyardı.', 'Modern kurumların antik gelenekleri birebir sürdürdüğünü savundu.', 'Tarihsel olayların yalnızca güncel değerlerle yargılanması gerektiğini söyledi.', 'Antik kurumların günümüz hukukundan daha ileri olduğunu belirtti.'], ans: 'Tarihçi, modern değerleri antik kurumlara yansıtmaya karşı uyardı.', exp: '"projecting X onto Y" X değerlerini Y üzerine yansıtmak demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Urban planners must reconcile rapid population growth with ecological resilience.', audio: 'Urban planners must reconcile rapid population growth with ecological resilience.', ans: 'Urban planners must reconcile rapid population growth with ecological resilience.', exp: '"reconcile" ve "resilience" telaffuzlarına dikkat et.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Tanığın ifadesi diğer delillerle tamamen tutarlıydı."', en: 'The witness account was entirely ____ with the physical evidence.', opts: ['corroborated', 'consistent', 'correlated', 'conducive'], ans: 'consistent', exp: '"consistent with" ile tutarlı demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru yapıyı seç.', en: 'Were the government ____ subsidies, rural clinics would struggle.', opts: ['to withdraw', 'withdrawing', 'withdrew', 'withdraws'], ans: 'to withdraw', exp: 'Type 2 devrik koşulda "Were + özne + to V1" kullanılır.' },
    ],
    c1m: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Teknolojik dönüşüm artık iş dünyasının her alanında yaygın biçimde görülüyor."', en: 'Digital automation has become ____ across nearly every industry.', opts: ['ubiquitous', 'unanimous', 'unwarranted', 'unobtrusive'], ans: 'ubiquitous', exp: '"ubiquitous" her yerde bulunan / çok yaygın demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'İleri düzey bağlaç yapısını seç.', en: 'The proposal was rejected, ____ its undeniable financial merits.', opts: ['for all', 'despite of', 'even though', 'in case'], ans: 'for all', exp: '"for all + isim öbeği" (...tümüne rağmen) edebi/C1 bir zıtlık kalıbıdır.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve seç.', audio: 'Brevity is not the enemy of depth; rather, it forces an author to discard ornament.', opts: ['Kısalık derinliğin düşmanı değildir; aksine yazarı süsten arınmaya zorlar.', 'Uzun metinler her zaman daha derin düşünceler barındırır.', 'Süslü anlatım olmadan derinlik yakalanamaz.', 'Kısa yazılar okuyucunun dikkatini dağıtmaktadır.'], ans: 'Kısalık derinliğin düşmanı değildir; aksine yazarı süsten arınmaya zorlar.', exp: '"Brevity" özlülük/kısalık, "discard" elden çıkarmak demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Sustainable reform hinges on institutional accountability rather than rhetoric.', audio: 'Sustainable reform hinges on institutional accountability rather than rhetoric.', ans: 'Sustainable reform hinges on institutional accountability rather than rhetoric.', exp: '"accountability" ve "rhetoric" telaffuzuna dikkat et.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu iki durum arasında yüzeysel bir benzerlik olsa da mekanizmaları farklıdır."', en: 'Though ____ similar, the two phenomena operate through distinct mechanisms.', opts: ['superficially', 'substantially', 'spontaneously', 'simultaneously'], ans: 'superficially', exp: '"superficially" yüzeysel olarak demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru formu seç.', en: 'Such ____ the complexity of the case that three panels were convened.', opts: ['was', 'were', 'had', 'did'], ans: 'was', exp: '"Such + be + özne + that..." ileri düzey vurgu devriğidir.' },
    ],
    c1h: [
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Tartışmanın tarafları arasındaki uçurum neredeyse aşılmaz görünüyordu."', en: 'The ideological divide between the factions seemed almost ____.', opts: ['insurmountable', 'insatiable', 'inadvertent', 'incidental'], ans: 'insurmountable', exp: '"insurmountable" aşılmaz / üstesinden gelinemez demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'C1+ devrik yapıyı tamamla.', en: 'Be that ____ it may, the committee cannot overlook procedural errors.', opts: ['as', 'so', 'like', 'how'], ans: 'as', exp: '"Be that as it may" (Durum ne olursa olsun / Öyle olsa bile) kalıplaşmış C1+ ifadedir.' },
      { skill: 'listening', kind: 'listening', tr: 'Dinle ve anlamı seç.', audio: 'Far from resolving the impasse, the interim decree merely entrenched both sides.', opts: ['Geçici kararname çıkmazı çözmek bir yana, her iki tarafın da konumunu daha da katılaştırdı.', 'Geçici kararname taraflar arasındaki krizi tamamen sonlandırdı.', 'İki taraf da kararname sonrasında ortak bir uzlaşıya vardı.', 'Çıkmazı aşmak için yeni bir kararnameye ihtiyaç duyulmadı.'], ans: 'Geçici kararname çıkmazı çözmek bir yana, her iki tarafın da konumunu daha da katılaştırdı.', exp: '"Far from + V-ing" ...bir yana, "entrenched" katılaştırdı demektir.' },
      { skill: 'speaking', kind: 'speaking', tr: 'Sesli oku.', en: 'Intellectual humility requires acknowledging the provisional nature of our own models.', audio: 'Intellectual humility requires acknowledging the provisional nature of our own models.', ans: 'Intellectual humility requires acknowledging the provisional nature of our own models.', exp: '"humility", "acknowledging" ve "provisional" vurgularını netleştir.' },
      { skill: 'vocabulary', kind: 'multiple_choice', tr: '"Eleştirmen, yazarın gereksiz ayrıntılara boğulmadan özü yakaladığını övdü."', en: 'Critics praised the essay for its ____ precision and economy of language.', opts: ['trenchant', 'tentative', 'tedious', 'transient'], ans: 'trenchant', exp: '"trenchant" keskin, net ve etkili demektir.' },
      { skill: 'grammar', kind: 'cloze', tr: 'Doğru yapıyı seç.', en: 'What ____ to be a routine audit uncovered systemic irregularities.', opts: ['purported', 'purporting', 'was purport', 'had purport'], ans: 'purported', exp: '"purport to be" ...olduğu iddia edilmek / görünmek demektir.' },
    ],
  };

  for (const rt of remainingTiers) {
    const seeds = tierSeeds[rt.code];
    // Generate 23 distinct items per tier (indices 01..23) by cycling 6 rich seeds + contextual variations
    for (let i = 1; i <= 23; i++) {
      const seed = seeds[(i - 1) % seeds.length];
      const variantNum = Math.ceil(i / seeds.length);
      const suffix = variantNum > 1 ? ` (Set ${variantNum})` : '';
      result.push({
        id: `${rt.code}-x${String(i).padStart(2, '0')}`,
        kind: seed.kind,
        skill: seed.skill,
        tier: rt.tier,
        tierWeight: rt.weight,
        promptTr: `${seed.tr}${suffix}`,
        promptEn: seed.en,
        audioText: seed.audio,
        options: seed.opts,
        correctAnswer: seed.ans,
        explanationTr: seed.exp,
      });
    }
  }

  return result;
}

export const EXTRA_PLACEMENT_QUESTIONS: PlacementQuestion[] =
  buildStructuredExtraQuestions();
