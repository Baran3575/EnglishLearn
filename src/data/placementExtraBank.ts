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
  // A1 (23 unique)
  { id: 'a1-x01', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Mutfakta büyük bir masa var." cümlesine uygun kelime hangisidir?', en: 'There is a big ____ in the kitchen.', opts: ['table', 'window', 'garden', 'street'], ans: 'table', exp: '"table" masa anlamına gelir.' },
  { id: 'a1-x02', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Boşluğu doğru zamirle tamamla.', en: '____ are very good students in my class.', opts: ['They', 'He', 'She', 'It'], ans: 'They', exp: 'Çoğul özne ile "are" kullanılır.' },
  { id: 'a1-x03', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Soğuk su içmek istiyorum." cümlesine en uygun sıfat hangisidir?', en: 'I want to drink ____ water.', opts: ['cold', 'heavy', 'noisy', 'short'], ans: 'cold', exp: '"cold water" soğuk su demektir.' },
  { id: 'a1-x04', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Aylardan önce gelen doğru edatı seç.', en: 'My birthday is ____ May.', opts: ['in', 'on', 'at', 'to'], ans: 'in', exp: 'Aylardan önce "in" edatı kullanılır.' },
  { id: 'a1-x05', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Dinle ve doğru Türkçe karşılığı seç.', audio: 'What time does the bus arrive?', opts: ['Otobüs saat kaçta gelir?', 'Otobüs durağı nerede?', 'Bu otobüs merkeze gider mi?', 'Bilet ücreti ne kadar?'], ans: 'Otobüs saat kaçta gelir?', exp: '"What time does ... arrive?" varış saatini sorar.' },
  { id: 'a1-x06', tier: 'A1', weight: 1, skill: 'speaking', kind: 'speaking', tr: 'Cümleyi sesli oku.', en: 'I have a small notebook on my desk.', audio: 'I have a small notebook on my desk.', ans: 'I have a small notebook on my desk.', exp: '"notebook" ve "desk" vurgularına dikkat et.' },
  { id: 'a1-x07', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Babam hafta sonları bahçede çalışır."', en: 'My father works in the ____ on weekends.', opts: ['garden', 'ceiling', 'pocket', 'bridge'], ans: 'garden', exp: '"garden" bahçe anlamına gelir.' },
  { id: 'a1-x08', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Geniş zaman olumsuz cümleyi tamamla.', en: 'She ____ like spicy food.', opts: ['does not', 'do not', 'is not', 'are not'], ans: 'does not', exp: 'Tekil üçüncü şahısta geniş zaman olumsuzluğu "does not" ile yapılır.' },
  { id: 'a1-x09', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Lütfen kapıyı kapat."', en: 'Please ____ the door.', opts: ['close', 'write', 'cook', 'listen'], ans: 'close', exp: '"close" kapatmak fiilidir.' },
  { id: 'a1-x10', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Pazar rutini cümlesini dinle ve anlamı seç.', audio: 'My brother plays football every Sunday.', opts: ['Erkek kardeşim her Pazar futbol oynar.', 'Erkek kardeşim Pazar günleri çalışır.', 'Kardeşim futbol izlemeyi sever.', 'Her gün okulda futbol oynarız.'], ans: 'Erkek kardeşim her Pazar futbol oynar.', exp: '"every Sunday" her Pazar anlamına gelir.' },
  { id: 'a1-x11', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Sahiplik sıfatını seç.', en: 'We love ____ new apartment.', opts: ['our', 'us', 'we', 'ours'], ans: 'our', exp: '"our" bizim anlamına gelen sahiplik sıfatıdır.' },
  { id: 'a1-x12', tier: 'A1', weight: 1, skill: 'speaking', kind: 'speaking', tr: 'Rica cümlesini sesli oku.', en: 'Can I have a glass of water, please?', audio: 'Can I have a glass of water, please?', ans: 'Can I have a glass of water, please?', exp: '"glass of water" akıcı bağlamasına dikkat et.' },
  { id: 'a1-x13', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bugün hava çok güneşli."', en: 'Today the weather is very ____.', opts: ['sunny', 'thirsty', 'hungry', 'tired'], ans: 'sunny', exp: '"sunny" güneşli demektir.' },
  { id: 'a1-x14', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Saatlerden önce gelen edatı seç.', en: 'Our class starts ____ nine o clock.', opts: ['at', 'in', 'on', 'by'], ans: 'at', exp: 'Saatlerden önce "at" kullanılır.' },
  { id: 'a1-x15', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Kitap okumayı seviyorum."', en: 'I like ____ books in the evening.', opts: ['reading', 'driving', 'swimming', 'wearing'], ans: 'reading', exp: '"read books" kitap okumaktır.' },
  { id: 'a1-x16', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Mağaza diyalogunu dinle ve doğru karşılığı seç.', audio: 'How much is this blue shirt?', opts: ['Bu mavi gömlek ne kadar?', 'Bu mavi gömleği deneyebilir miyim?', 'Mavi gömlekler nerede?', 'Başka rengi var mı?'], ans: 'Bu mavi gömlek ne kadar?', exp: '"How much is..." fiyat sorar.' },
  { id: 'a1-x17', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Doğru soru kelimesini seç.', en: '____ is your favorite color?', opts: ['What', 'Who', 'Where', 'When'], ans: 'What', exp: 'Nesne veya renk sorarken "What" kullanılır.' },
  { id: 'a1-x18', tier: 'A1', weight: 1, skill: 'speaking', kind: 'speaking', tr: 'Teşekkür ifadesini sesli oku.', en: 'Thank you very much for your help.', audio: 'Thank you very much for your help.', ans: 'Thank you very much for your help.', exp: '"Thank" kelimesinde peltek "th" sesini vurgula.' },
  { id: 'a1-x19', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Tren istasyonu otele çok yakın."', en: 'The train station is very ____ to the hotel.', opts: ['close', 'far', 'tall', 'deep'], ans: 'close', exp: '"close to" bir yere yakın olmak demektir.' },
  { id: 'a1-x20', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Şimdiki zaman yapısını tamamla.', en: 'Look! It ____ raining outside.', opts: ['is', 'are', 'am', 'be'], ans: 'is', exp: 'Şu an gerçekleşen eylemde is/are + V-ing kullanılır.' },
  { id: 'a1-x21', tier: 'A1', weight: 1, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Akşam yemeğini saat yedide yeriz."', en: 'We have ____ at seven in the evening.', opts: ['dinner', 'breakfast', 'morning', 'school'], ans: 'dinner', exp: '"dinner" akşam yemeğidir.' },
  { id: 'a1-x22', tier: 'A1', weight: 1, skill: 'listening', kind: 'listening', tr: 'Rica cümlesini dinle ve anlamı seç.', audio: 'Please speak slowly, I am learning English.', opts: ['Lütfen yavaş konuşun, İngilizce öğreniyorum.', 'Lütfen tekrar edin, sizi duyamıyorum.', 'İngilizce dersim saat beşte başlıyor.', 'Türkçe konuşabilir misiniz?'], ans: 'Lütfen yavaş konuşun, İngilizce öğreniyorum.', exp: '"speak slowly" yavaş konuşmak anlamına gelir.' },
  { id: 'a1-x23', tier: 'A1', weight: 1, skill: 'grammar', kind: 'cloze', tr: 'Çoğul ismi doğru seç.', en: 'There are three ____ in the room.', opts: ['children', 'child', 'childs', 'childrens'], ans: 'children', exp: '"child" kelimesinin düzensiz çoğulu "children"dır.' },

  // A2 (23 unique)
  { id: 'a2-x01', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Biletleri internetten önceden satın aldık."', en: 'We ____ the tickets online in advance.', opts: ['bought', 'taught', 'caught', 'thought'], ans: 'bought', exp: '"buy" fiilinin V2 hali "bought"tur.' },
  { id: 'a2-x02', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Geçmişte kesilen eylem yapısını tamamla.', en: 'While I was walking home, I ____ an old friend.', opts: ['met', 'meet', 'meeting', 'meets'], ans: 'met', exp: 'Süren geçmiş eylemi kesen kısa olay Simple Past (met) ile verilir.' },
  { id: 'a2-x03', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Tavsiye cümlesini dinle ve anlamı seç.', audio: 'You should take an umbrella because it might rain later.', opts: ['Daha sonra yağmur yağabileceği için yanına şemsiye almalısın.', 'Yağmur durduktan sonra dışarı çıkabiliriz.', 'Şemsiyeni evde unuttuğun için ıslandın.', 'Hava raporuna göre bugün yağmur yok.'], ans: 'Daha sonra yağmur yağabileceği için yanına şemsiye almalısın.', exp: '"might" olasılık, "should" tavsiye bildirir.' },
  { id: 'a2-x04', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Süre sorusunu sesli oku.', en: 'How long does it take to get to the airport?', audio: 'How long does it take to get to the airport?', ans: 'How long does it take to get to the airport?', exp: '"How long does it take" kalıbını akıcı oku.' },
  { id: 'a2-x05', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu restoranın servisi gerçekten çok hızlı."', en: 'The ____ at this restaurant is really fast.', opts: ['service', 'surface', 'suitcase', 'silence'], ans: 'service', exp: '"service" hizmet/servis demektir.' },
  { id: 'a2-x06', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Gelecek plan yapısını tamamla.', en: 'We are ____ to visit Antalya next month.', opts: ['going', 'go', 'will', 'went'], ans: 'going', exp: 'Planlanmış gelecek için "be going to + V1" kullanılır.' },
  { id: 'a2-x07', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Pasaportunu kontrol etmeyi unutma."', en: 'Do not ____ to check your passport.', opts: ['forget', 'forgive', 'follow', 'finish'], ans: 'forget', exp: '"forget to" bir şeyi yapmayı unutmak demektir.' },
  { id: 'a2-x08', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Sayılamayan isim ile uyumlu miktar belirleyicisini seç.', en: 'How ____ sugar do you take in your tea?', opts: ['much', 'many', 'few', 'several'], ans: 'much', exp: 'Sayılamayan isimlerde (sugar) "How much" kullanılır.' },
  { id: 'a2-x09', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Ev içi diyalogu dinle ve doğru bilgiyi seç.', audio: 'I left my keys on the kitchen counter before leaving.', opts: ['Çıkmadan önce anahtarlarımı mutfak tezgahında bıraktım.', 'Anahtarlarımı mutfak masasının altında buldum.', 'Evden çıkmadan önce kapıyı kilitlemeyi unuttum.', 'Mutfak kapısının anahtarı kaybolmuş.'], ans: 'Çıkmadan önce anahtarlarımı mutfak tezgahında bıraktım.', exp: '"kitchen counter" mutfak tezgahı demektir.' },
  { id: 'a2-x10', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Ödeme sorusunu sesli oku.', en: 'Could I pay by credit card here?', audio: 'Could I pay by credit card here?', ans: 'Could I pay by credit card here?', exp: '"credit card" kelimelerindeki vurguya dikkat et.' },
  { id: 'a2-x11', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Sınavdan önce biraz gergin hissediyorum."', en: 'I feel a bit ____ before the exam.', opts: ['nervous', 'narrow', 'noisy', 'native'], ans: 'nervous', exp: '"nervous" gergin/heyecanlı demektir.' },
  { id: 'a2-x12', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'En üstünlük (Superlative) yapısını tamamla.', en: 'This is the ____ movie I have seen this year.', opts: ['best', 'better', 'good', 'most good'], ans: 'best', exp: '"good" sıfatının superlative hali "the best"tir.' },
  { id: 'a2-x13', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Lütfen formu siyah tükenmez kalemle doldurun."', en: 'Please ____ out the form with a black pen.', opts: ['fill', 'fall', 'feel', 'fail'], ans: 'fill', exp: '"fill out" form doldurmak demektir.' },
  { id: 'a2-x14', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Zorunluluk yapısını tamamla.', en: 'Passengers ____ show their tickets at the gate.', opts: ['must', 'musted', 'can to', 'should to'], ans: 'must', exp: 'Modal fiillerden sonra yalın fiil gelir.' },
  { id: 'a2-x15', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Çalışma saatlerini dinle ve doğru karşılığı seç.', audio: 'The pharmacy across the street stays open until midnight.', opts: ['Karşı sokaktaki eczane gece yarısına kadar açık kalır.', 'Eczane akşam saat altıda kapanır.', 'Sokaktaki tüm dükkanlar gece açık.', 'En yakın eczane iki sokak ötede.'], ans: 'Karşı sokaktaki eczane gece yarısına kadar açık kalır.', exp: '"across the street" karşı sokakta demektir.' },
  { id: 'a2-x16', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Buluşma cümlesini sesli oku.', en: 'Let us meet in front of the library at four.', audio: 'Let us meet in front of the library at four.', ans: 'Let us meet in front of the library at four.', exp: '"in front of" ve "library" telaffuzuna odaklan.' },
  { id: 'a2-x17', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Çantam oldukça ağır çünkü içinde dizüstü bilgisayar var."', en: 'My bag is quite ____ because there is a laptop inside.', opts: ['heavy', 'empty', 'cheap', 'bright'], ans: 'heavy', exp: '"heavy" ağır demektir.' },
  { id: 'a2-x18', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Geçmiş zaman soru yapısını tamamla.', en: 'Where ____ you go on your last holiday?', opts: ['did', 'do', 'were', 'was'], ans: 'did', exp: 'Fiil cümlesinde geçmiş zaman sorusu "did" ile kurulur.' },
  { id: 'a2-x19', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Yeni bir dil öğrenmek günlük pratik gerektirir."', en: 'Learning a new language ____ daily practice.', opts: ['requires', 'refuses', 'repairs', 'reminds'], ans: 'requires', exp: '"require" gerektirmek anlamına gelir.' },
  { id: 'a2-x20', tier: 'A2', weight: 2, skill: 'listening', kind: 'listening', tr: 'Seyahat tercihini dinle ve anlamı seç.', audio: 'I prefer travelling by train because it is more comfortable.', opts: ['Daha konforlu olduğu için trenle seyahat etmeyi tercih ederim.', 'Tren biletleri uçaktan daha ucuzdur.', 'Otobüsle seyahat etmek bana daha hızlı geliyor.', 'Konforlu bir otel odası ayırttım.'], ans: 'Daha konforlu olduğu için trenle seyahat etmeyi tercih ederim.', exp: '"prefer" tercih etmek anlamına gelir.' },
  { id: 'a2-x21', tier: 'A2', weight: 2, skill: 'grammar', kind: 'cloze', tr: 'Neden bildiren doğru bağlacı seç.', en: 'I stayed at home ____ I had a headache.', opts: ['because', 'so', 'but', 'or'], ans: 'because', exp: 'Neden bildirirken "because" kullanılır.' },
  { id: 'a2-x22', tier: 'A2', weight: 2, skill: 'speaking', kind: 'speaking', tr: 'Restoran sorusunu sesli oku.', en: 'Would you like to order dessert now?', audio: 'Would you like to order dessert now?', ans: 'Would you like to order dessert now?', exp: '"dessert" kelimesinde vurgu ikinci hecededir.' },
  { id: 'a2-x23', tier: 'A2', weight: 2, skill: 'vocabulary', kind: 'multiple_choice', tr: '"Bu kelimeyi sözlükten kontrol edelim."', en: 'Let us ____ this word up in the dictionary.', opts: ['look', 'make', 'give', 'take'], ans: 'look', exp: '"look up" sözlükte/kaynakta aramak demektir.' },
];

// Unique lexical, grammar, listening, and speaking generators for B1 Low .. C1 High (no Set N repeats!)
const LEXICAL_POOL: Array<{
  tier: CefrTier;
  weight: number;
  items: Array<[string, string, [string, string, string, string], string, string]>;
}> = [
  {
    tier: 'B1 Low',
    weight: 3,
    items: [
      ['"Yeni işinde kısa sürede başarılı oldu."', 'She ____ in her new role within a few months.', ['succeeded', 'suggested', 'survived', 'suspected'], 'succeeded', '"succeed in" bir alanda başarılı olmak demektir.'],
      ['"Bu iki şehir arasındaki mesafe yaklaşık 300 kilometre."', 'The ____ between the two cities is about 300 kilometers.', ['distance', 'direction', 'difference', 'decision'], 'distance', '"distance" mesafe anlamına gelir.'],
      ['"Fiyatların önümüzdeki ay artması bekleniyor."', 'Prices are expected to ____ next month.', ['increase', 'include', 'involve', 'inspire'], 'increase', '"increase" artmak/yükselmek demektir.'],
      ['"Bu kararın uzun vadede olumlu etkileri olacak."', 'This decision will have a positive ____ in the long run.', ['impact', 'income', 'injury', 'insect'], 'impact', '"positive impact" olumlu etki demektir.'],
      ['"Konferansa katılmak için Cuma gününe kadar kayıt olmalıyım."', 'I need to ____ for the conference before Friday.', ['register', 'recover', 'reduce', 'reflect'], 'register', '"register for" kayıt yaptırmak demektir.'],
      ['"Eski binaları korumak şehrin kimliği için önemlidir."', 'Preserving old buildings is important for the city’s ____.', ['identity', 'industry', 'interval', 'incident'], 'identity', '"identity" kimlik anlamına gelir.'],
      ['"Bu iki ürün görünüşte neredeyse aynı."', 'These two products look almost ____.', ['identical', 'initial', 'internal', 'informal'], 'identical', '"identical" tıpatıp aynı demektir.'],
      ['"Çalışma saatlerini daha esnek hale getirdik."', 'We made our working hours more ____.', ['flexible', 'frequent', 'formal', 'fragile'], 'flexible', '"flexible" esnek anlamına gelir.'],
      ['"We have lived in this neighborhood ____ 2019." boşluğuna ne gelir?', 'We have lived in this neighborhood ____ 2019.', ['since', 'for', 'during', 'until'], 'since', 'Başlangıç yılından önce "since" kullanılır.'],
      ['"She is very interested ____ modern architecture." boşluğunu doldur.', 'She is very interested ____ modern architecture.', ['in', 'on', 'at', 'for'], 'in', '"interested in" kalıbı her zaman "in" alır.'],
      ['"He speaks English very ____." cümlesinde doğru zarf hangisidir?', 'He speaks English very ____.', ['fluently', 'fluent', 'fluency', 'more fluent'], 'fluently', 'Fiili niteleyen sözcük zarf olmalıdır.'],
      ['"I will call you as soon as I ____ at the hotel." boşluğunu tamamla.', 'I will call you as soon as I ____ at the hotel.', ['arrive', 'will arrive', 'arrived', 'arriving'], 'arrive', 'Zaman bağlaçlarından sonra Simple Present kullanılır.'],
      ['"This suitcase is ____ heavy for me to carry alone." yapısını tamamla.', 'This suitcase is ____ heavy for me to carry alone.', ['too', 'enough', 'such', 'many'], 'too', '"too + sıfat + to V1" aşırı anlamı taşır.'],
      ['"She avoided ____ about the problem during dinner." fiilini seç.', 'She avoided ____ about the problem during dinner.', ['talking', 'to talk', 'talk', 'talked'], 'talking', '"avoid" ardından gerund (-ing) alır.'],
      ['"The museum ____ by thousands of tourists every week." edilgen yapısını seç.', 'The museum ____ by thousands of tourists every week.', ['is visited', 'visited', 'visiting', 'has visit'], 'is visited', 'Geniş zaman edilgen yapı: is/are + V3.'],
      ['"Sistemi güncellemeden önce dosyalarını yedekle." sesli ifadesi:', 'Make sure you ____ up your files before updating.', ['back', 'pack', 'lock', 'pick'], 'back', '"back up" yedeklemek demektir.'],
      ['"Toplantıyı yarın öğleden sonraya erteleyebilir miyiz?"', 'Could we ____ our call to tomorrow afternoon?', ['reschedule', 'remove', 'repair', 'repeat'], 'reschedule', '"reschedule" yeniden planlamak demektir.'],
      ['"Kahvemiz bittiği için markete gidiyorum."', 'We ____ out of coffee, so I am going to the market.', ['ran', 'got', 'went', 'made'], 'ran', '"run out of" tükenmek demektir.'],
      ['"Herhangi bir nokta belirsizse sormaktan çekinmeyin."', 'Do not ____ to ask if anything seems unclear.', ['hesitate', 'celebrate', 'separate', 'decorate'], 'hesitate', '"hesitate to" çekinmek demektir.'],
      ['"Gelecek Pazartesi tüm ekiple tanışmayı dört gözle bekliyorum."', 'I am looking ____ to meeting the whole team.', ['forward', 'ahead', 'after', 'around'], 'forward', '"look forward to" dört gözle beklemek demektir.'],
      ['"Bu rapordaki bilgiler oldukça güncel."', 'The information in this report is up to ____.', ['date', 'time', 'hour', 'year'], 'date', '"up to date" güncel anlamına gelir.'],
      ['"Uçuş güvenliği için kemerlerinizi bağlı tutun."', 'Please keep your seatbelts ____ during the flight.', ['fastened', 'opened', 'folded', 'dropped'], 'fastened', '"fasten seatbelt" kemer bağlamak demektir.'],
      ['"Yeni yazılıma alışmam sadece iki gün sürdü."', 'It only took me two days to get ____ to the new software.', ['used', 'use', 'using', 'useful'], 'used', '"get used to" alışmak anlamına gelir.'],
    ],
  },
  {
    tier: 'B1 Mid',
    weight: 4,
    items: [
      ['"Projenin başarısı ekibin iş birliğine bağlıdır."', 'The success of the project ____ on team collaboration.', ['depends', 'consists', 'insists', 'prevents'], 'depends', '"depend on" bağlı olmak demektir.'],
      ['"Sıkı çalışmasına rağmen final sınavını zorlayıcı buldu."', '____ he studied hard, he found the final exam challenging.', ['Although', 'Despite', 'Because of', 'Unless'], 'Although', 'Tam cümle önünde zıtlık bağlacı "Although" kullanılır.'],
      ['"Maliyetleri düşürmek için yeni bir strateji geliştirdik."', 'We developed a new strategy to ____ operational costs.', ['reduce', 'refuse', 'remind', 'replace'], 'reduce', '"reduce costs" maliyetleri azaltmak demektir.'],
      ['"Devam etmeden önce kısa bir ara vermeyi önerdi."', 'She suggested ____ a short break before continuing.', ['taking', 'to take', 'take', 'took'], 'taking', '"suggest + V-ing" kalıbı kullanılır.'],
      ['"Bu cihaz günlük kullanım için son derece kullanışlıdır."', 'This device is extremely ____ for daily commuting.', ['practical', 'partial', 'passive', 'patient'], 'practical', '"practical" kullanışlı/pratik demektir.'],
      ['"Havaalanına gitmeden önce bavulumuzu tarttık."', 'We ____ our luggage before heading to the airport.', ['weighed', 'waited', 'waved', 'worn'], 'weighed', '"weigh" tartmak demektir.'],
      ['"Toplantı notlarını tüm katılımcılarla paylaştım."', 'I ____ the meeting notes with all participants.', ['shared', 'spared', 'stared', 'scared'], 'shared', '"share with" ile paylaşmak demektir.'],
      ['"Yeni kütüphane öğrencilere sessiz çalışma alanları sunuyor."', 'The new library ____ quiet study spaces for students.', ['provides', 'prevents', 'pretends', 'protects'], 'provides', '"provide" sağlamak/sunmak demektir.'],
      ['"Biletini kaybetmemen için güvenli bir cebe koy."', 'Put your ticket in a safe pocket ____ you lose it.', ['in case', 'so that', 'even if', 'as long as'], 'in case', '"in case" ihtimaline karşı demektir.'],
      ['"Doktor ona daha fazla uyumasını tavsiye etti."', 'The doctor ____ him to get more sleep.', ['advised', 'noticed', 'warned', 'refused'], 'advised', '"advise someone to do" tavsiye etmek demektir.'],
      ['"Şehir merkezindeki trafik akşamları yoğunlaşıyor."', 'Traffic in the city center gets ____ in the evenings.', ['heavier', 'higher', 'louder', 'wider'], 'heavier', '"heavy traffic" yoğun trafik eşdizimidir.'],
      ['"Bu iki teklifi dikkatlice karşılaştırmamız gerekiyor."', 'We need to ____ these two proposals carefully.', ['compare', 'compete', 'complain', 'complete'], 'compare', '"compare" karşılaştırmak demektir.'],
      ['"Yolculuk boyunca manzaranın tadını çıkardık."', 'We ____ the scenery throughout the entire journey.', ['enjoyed', 'avoided', 'afforded', 'admitted'], 'enjoyed', '"enjoy" keyfini çıkarmak demektir.'],
      ['"Raporu zamanında bitirmek için fazladan çaba harcadılar."', 'They made an extra ____ to finish the report on time.', ['effort', 'effect', 'event', 'error'], 'effort', '"make an effort" çaba göstermek demektir.'],
      ['"Sınav sonuçları gelecek hafta duyurulacak."', 'The exam results will be ____ next week.', ['announced', 'pronounced', 'bounced', 'renounced'], 'announced', '"announce" duyurmak demektir.'],
      ['"Elektrik kesintisi nedeniyle sunum yarıda kaldı."', 'The presentation was interrupted ____ a power outage.', ['due to', 'instead of', 'apart from', 'as well as'], 'due to', '"due to" nedeniyle demektir.'],
      ['"Bu mahalle son beş yılda hızla gelişti."', 'This neighborhood has ____ rapidly over the past five years.', ['developed', 'delivered', 'deserved', 'delayed'], 'developed', '"develop" gelişmek demektir.'],
      ['"Sorunu çözmeden önce kök nedenini anlamalıyız."', 'We must understand the root ____ before solving the issue.', ['cause', 'case', 'course', 'coast'], 'cause', '"root cause" kök neden demektir.'],
      ['"Öğrencilerin çoğu derse aktif olarak katıldı."', 'Most students ____ actively in the discussion.', ['participated', 'persuaded', 'performed', 'permitted'], 'participated', '"participate in" katılmak demektir.'],
      ['"Bu belgeyi imzalamadan önce şartları incele."', 'Review the ____ before signing this document.', ['terms', 'turns', 'tones', 'tales'], 'terms', '"terms" sözleşme şartları demektir.'],
      ['"Yeni düzenleme çalışanların güvenliğini artırmayı hedefliyor."', 'The new policy aims to ____ workplace safety.', ['improve', 'approve', 'prove', 'remove'], 'improve', '"improve safety" güvenliği iyileştirmek demektir.'],
      ['"Tren istasyondan ayrıldığında yağmur henüz dinmişti."', 'The rain had just stopped ____ the train departed.', ['when', 'while', 'during', 'since'], 'when', 'Tam o anda anlamında "when" kullanılır.'],
      ['"Bu kurs konuşma özgüvenini artırmak için tasarlandı."', 'This course is ____ to boost your speaking confidence.', ['designed', 'resigned', 'assigned', 'signed'], 'designed', '"designed to" ...için tasarlanmış demektir.'],
    ],
  },
  {
    tier: 'B1 High',
    weight: 5,
    items: [
      ['"Sunum sırasında küçük bir teknik aksaklık yaşadık."', 'We experienced a minor technical ____ during the presentation.', ['glitch', 'glory', 'glimpse', 'glance'], 'glitch', '"technical glitch" teknik aksaklık demektir.'],
      ['"Bana daha önce söyleyebilirdin; sana yardım ederdim."', 'You ____ have told me earlier; I would have helped you.', ['could', 'can', 'may', 'will'], 'could', '"could have + V3" geçmişte mümkün olan fırsatı belirtir.'],
      ['"Araştırma sonuçları önceki tahminlerle çelişiyor."', 'The survey results ____ earlier predictions.', ['contradict', 'contribute', 'concentrate', 'construct'], 'contradict', '"contradict" çelişmek anlamına gelir.'],
      ['"Kariyer değiştirmeye karar vermemin tam nedeni budur."', 'That is the exact reason ____ I decided to switch careers.', ['why', 'which', 'whom', 'whose'], 'why', '"reason why" neden açıklarken kullanılır.'],
      ['"Uzun vadeli sözleşmeye girmeden önce her maddeyi oku."', 'Read every ____ carefully before signing a long-term contract.', ['clause', 'cause', 'pause', 'sauce'], 'clause', '"clause" sözleşme maddesi demektir.'],
      ['"Şirket müşteri geri bildirimlerini ciddiye alıyor."', 'The company takes customer ____ very seriously.', ['feedback', 'feedstock', 'footprint', 'forecast'], 'feedback', '"feedback" geri bildirim demektir.'],
      ['"Bu projede beklenenden daha fazla kaynak tükettik."', 'We consumed more ____ than expected on this project.', ['resources', 'responses', 'requests', 'reserves'], 'resources', '"resources" kaynaklar demektir.'],
      ['"Ekip lideri görevleri adil bir şekilde dağıttı."', 'The team lead ____ tasks fairly among members.', ['distributed', 'disturbed', 'dismissed', 'disputed'], 'distributed', '"distribute" dağıtmak/paylaştırmak demektir.'],
      ['"Yeterli uyku almamak odaklanmayı doğrudan zayıflatır."', 'Lack of adequate sleep directly ____ concentration.', ['impairs', 'repairs', 'compares', 'prepares'], 'impairs', '"impair" zayıflatmak/bozmak demektir.'],
      ['"Bu yöntem hem zaman hem maliyet açısından verimlidir."', 'This method is ____ in terms of both time and cost.', ['efficient', 'sufficient', 'proficient', 'deficient'], 'efficient', '"efficient" verimli demektir.'],
      ['"Planlanan tarihe yetişmek için önceliklerimizi belirledik."', 'We set clear ____ to meet the planned deadline.', ['priorities', 'properties', 'probabilities', 'proportions'], 'priorities', '"priorities" öncelikler demektir.'],
      ['"Tartışma sırasında sakin ve yapıcı bir ton korudu."', 'She maintained a calm and ____ tone during the debate.', ['constructive', 'destructive', 'consecutive', 'conservative'], 'constructive', '"constructive" yapıcı demektir.'],
      ['"Yeni yazılım eski dosyalarla tamamen uyumlu."', 'The new software is fully ____ with older files.', ['compatible', 'comparable', 'competitive', 'comprehensive'], 'compatible', '"compatible with" ile uyumlu demektir.'],
      ['"Sektördeki rekabet son yıllarda giderek arttı."', 'Competition in the ____ has intensified in recent years.', ['sector', 'section', 'session', 'selection'], 'sector', '"sector" sektör demektir.'],
      ['"Bu öneriyi kabul etmeden önce riskleri değerlendirmeliyiz."', 'We should ____ the risks before accepting this proposal.', ['assess', 'assist', 'assert', 'assume'], 'assess', '"assess risks" riskleri değerlendirmek demektir.'],
      ['"Konuşmacı karmaşık fikri sade bir örnekle açıkladı."', 'The speaker ____ the complex idea with a simple example.', ['illustrated', 'eliminated', 'imitated', 'isolated'], 'illustrated', '"illustrate" örnekle açıklamak demektir.'],
      ['"Gönüllülerin katkısı olmasaydı etkinlik gerçekleşemezdi."', 'Without the ____ of volunteers, the event could not happen.', ['contribution', 'constitution', 'distribution', 'substitution'], 'contribution', '"contribution" katkı demektir.'],
      ['"Üniversite yıllarında edindiği beceriler kariyerini şekillendirdi."', 'Skills ____ during university shaped her career.', ['acquired', 'required', 'inquired', 'admired'], 'acquired', '"acquire skills" beceri edinmek demektir.'],
      ['"Raporun giriş bölümü çalışmanın kapsamını özetliyor."', 'The introduction outlines the ____ of the study.', ['scope', 'slope', 'score', 'scale'], 'scope', '"scope of the study" çalışmanın kapsamı demektir.'],
      ['"Yeni düzenleme yürürlüğe girdiğinde herkes bilgilendirilecek."', 'Everyone will be notified once the rule takes ____.', ['effect', 'affect', 'effort', 'aspect'], 'effect', '"take effect" yürürlüğe girmek demektir.'],
      ['"Kısa vadeli kazançlar uğruna kaliteyi feda etmemeliyiz."', 'We must not ____ quality for short-term gains.', ['compromise', 'comprise', 'compensate', 'comprehend'], 'compromise', '"compromise quality" kaliteden ödün vermek demektir.'],
      ['"Bu iki şehir kültürel açıdan zengin bir mirasa sahip."', 'Both cities possess a rich cultural ____.', ['heritage', 'hesitation', 'hierarchy', 'hypothesis'], 'heritage', '"cultural heritage" kültürel miras demektir.'],
      ['"Sorunun geçici değil kalıcı bir çözümü olmalı."', 'The issue requires a ____ solution rather than a quick fix.', ['permanent', 'prominent', 'relevant', 'hesitant'], 'permanent', '"permanent" kalıcı demektir.'],
    ],
  },
  {
    tier: 'B2 Low',
    weight: 6,
    items: [
      ['"Ekonomik belirsizlik tüketicilerin harcama alışkanlıklarını değiştirdi."', 'Economic uncertainty has ____ consumer spending habits.', ['altered', 'allied', 'aligned', 'allocated'], 'altered', '"alter" değiştirmek demektir.'],
      ['"Bursu kabul etseydi şu an Berlin’de yaşıyor olurdu."', 'If she had accepted that scholarship, she ____ in Berlin now.', ['would be living', 'will live', 'lived', 'has lived'], 'would be living', 'Mixed conditional yapısıdır.'],
      ['"Yasa tasarısı mecliste hararetli bir tartışma başlattı."', 'The proposed bill ____ a heated debate in parliament.', ['sparked', 'spared', 'spilled', 'spun'], 'sparked', '"spark a debate" tartışma tetiklemek demektir.'],
      ['"Komite 2030’a kadar emisyonları azaltmaya kararlıdır."', 'The committee is committed ____ reducing emissions by 2030.', ['to', 'for', 'with', 'at'], 'to', '"committed to + V-ing" kalıbıdır.'],
      ['"Yaygın inanışın aksine çoklu görev verimliliği düşürür."', '____ to popular belief, multitasking lowers productivity.', ['Contrary', 'Opposite', 'Different', 'Reverse'], 'Contrary', '"Contrary to popular belief" kalıbıdır.'],
      ['"Geçici aksiliklerle yapısal sorunları ayırt etmeliyiz."', 'We must ____ between temporary setbacks and structural flaws.', ['distinguish', 'extinguish', 'relinquish', 'vanish'], 'distinguish', '"distinguish between" ayırt etmek demektir.'],
      ['"Araştırma bulguları politika yapıcılara yeni bir bakış sundu."', 'The research ____ offered policymakers a fresh perspective.', ['findings', 'foundings', 'fundings', 'fittings'], 'findings', '"research findings" araştırma bulguları demektir.'],
      ['"Bütçe kısıtlamaları nedeniyle bazı projeler askıya alındı."', 'Several projects were ____ due to budget constraints.', ['suspended', 'suspected', 'sustained', 'surpassed'], 'suspended', '"suspend" askıya almak demektir.'],
      ['"Kullanıcıların çoğu karmaşık arayüzlerden kaçınır."', 'Most users tend to ____ overly complex interfaces.', ['shun', 'shut', 'share', 'shift'], 'shun', '"shun" kaçınmak/uzak durmak demektir.'],
      ['"Bu anlaşma her iki taraf için de somut faydalar sağlar."', 'This agreement delivers ____ benefits for both parties.', ['tangible', 'fragile', 'hostile', 'mobile'], 'tangible', '"tangible benefits" somut faydalar demektir.'],
      ['"Çalışanların motivasyonunu korumak için şeffaf iletişim şarttır."', 'Transparent communication is ____ to sustaining morale.', ['vital', 'trivial', 'verbal', 'visual'], 'vital', '"vital to" hayati önemde demektir.'],
      ['"Yönetim, eski sistemin kademeli olarak kaldırılmasını onayladı."', 'Management approved the gradual ____ out of the legacy system.', ['phasing', 'facing', 'pacing', 'placing'], 'phasing', '"phase out" kademeli olarak kullanımdan kaldırmak demektir.'],
      ['"İstatistikler tek başına hikayenin tamamını anlatmaz."', 'Statistics alone rarely convey the ____ picture.', ['full', 'fill', 'fell', 'foil'], 'full', '"full picture" resmin tamamı demektir.'],
      ['"Sözleşmedeki belirsiz ifadeler ileride anlaşmazlığa yol açabilir."', 'Vague wording in contracts can ____ disputes later on.', ['trigger', 'linger', 'hinder', 'wander'], 'trigger', '"trigger disputes" anlaşmazlık tetiklemek demektir.'],
      ['"Küçük ölçekli bir pilot test büyük hataları önleyebilir."', 'A small-scale pilot test can ____ costly mistakes.', ['prevent', 'present', 'pretend', 'preserve'], 'prevent', '"prevent" önlemek demektir.'],
      ['"Eğitim programının amacı analitik düşünmeyi teşvik etmektir."', 'The curriculum aims to ____ analytical thinking.', ['foster', 'faster', 'fluster', 'filter'], 'foster', '"foster" teşvik etmek/beslemek demektir.'],
      ['"Müşteri sadakati tutarlı hizmet kalitesiyle inşa edilir."', 'Customer loyalty is built through ____ service quality.', ['consistent', 'resistant', 'insistent', 'persistent'], 'consistent', '"consistent" tutarlı demektir.'],
      ['"Pazar talebindeki ani düşüş stok fazlasına neden oldu."', 'A sharp drop in demand led to excess ____.', ['inventory', 'invention', 'intention', 'intervention'], 'inventory', '"inventory" stok/envanter demektir.'],
      ['"Uzmanlar bu trendin önümüzdeki on yıl süreceğini öngörüyor."', 'Analysts ____ this trend will persist for the next decade.', ['forecast', 'forbid', 'forgive', 'forsake'], 'forecast', '"forecast" öngörmek/tahmin etmek demektir.'],
      ['"İki teklif arasında yalnızca küçük bir maliyet farkı var."', 'There is only a ____ cost difference between the two bids.', ['marginal', 'massive', 'manual', 'mutual'], 'marginal', '"marginal" cüzi/sınırda demektir.'],
      ['"Güvenlik açığı tespit edilir edilmez yama yayınlandı."', 'A patch was deployed as soon as the ____ was detected.', ['flaw', 'flow', 'flee', 'flex'], 'flaw', '"flaw" kusur/açık demektir.'],
      ['"Çevre dostu ambalajlara geçiş hızlanıyor."', 'The ____ toward eco-friendly packaging is accelerating.', ['transition', 'transaction', 'translation', 'transmission'], 'transition', '"transition toward" ...e geçiş demektir.'],
      ['"Bu kural istisnasız tüm başvurular için geçerlidir."', 'This criterion ____ to all applications without exception.', ['applies', 'implies', 'replies', 'supplies'], 'applies', '"apply to" için geçerli olmak demektir.'],
    ],
  },
  {
    tier: 'B2 Mid',
    weight: 7,
    items: [
      ['"Yeni düzenleme küçük işletmeler üzerindeki yükü hafifletmeyi hedefliyor."', 'The new regulation aims to ____ the burden on small businesses.', ['alleviate', 'aggravate', 'allocate', 'alternate'], 'alleviate', '"alleviate the burden" yükü hafifletmek demektir.'],
      ['"Satışlar ancak son çeyrekte toparlanmaya başladı."', 'It was not until the final quarter ____ sales began to recover.', ['that', 'when', 'which', 'what'], 'that', '"It was not until ... that ..." vurgu kalıbıdır.'],
      ['"Rapor, küresel tedarik zincirindeki kırılganlıkları ortaya koyuyor."', 'The report highlights critical ____ in the global supply chain.', ['vulnerabilities', 'velocities', 'vicinities', 'varieties'], 'vulnerabilities', '"vulnerability" kırılganlık demektir.'],
      ['"Olası risklere rağmen yönetim kurulu genişlemeyi onayladı."', '____ the potential risks, the board approved the expansion.', ['Notwithstanding', 'Nevertheless', 'However', 'Unless'], 'Notwithstanding', '"Notwithstanding" (-e rağmen) edat olarak kullanılır.'],
      ['"Açık konuşmak gerekirse mevcut altyapı bu yükü taşıyamaz."', 'To put it ____, our current infrastructure cannot handle this load.', ['bluntly', 'briefly', 'blindly', 'broadly'], 'bluntly', '"To put it bluntly" açık konuşmak gerekirse demektir.'],
      ['"Karmaşıklık yerine netliği seçmek iletişimi güçlendirir."', 'Prioritizing clarity ____ complexity leads to stronger communication.', ['over', 'under', 'upon', 'into'], 'over', '"prioritize X over Y" X’i Y’ye tercih etmek demektir.'],
      ['"Veri kalitesi düşükse en gelişmiş model bile yanıltıcı sonuç verir."', 'Poor data quality ____ even the most sophisticated model.', ['undermines', 'underlines', 'undertakes', 'underwrites'], 'undermines', '"undermine" baltalamak/zayıflatmak demektir.'],
      ['"Katılımcıların tepkileri beklenmedik bir ikilemi gün yüzüne çıkardı."', 'Participant responses exposed an unexpected ____.', ['dilemma', 'diagram', 'diploma', 'doctrine'], 'dilemma', '"dilemma" ikilem demektir.'],
      ['"Bu politika kısa vadede popüler olsa da uzun vadede sürdürülemez."', 'Although popular initially, the policy is ____ in the long run.', ['unsustainable', 'unavoidable', 'unbelievable', 'unanimous'], 'unsustainable', '"unsustainable" sürdürülemez demektir.'],
      ['"Araştırma ekibi örneklemin çeşitliliğini artırmaya karar verdi."', 'The research team decided to broaden sample ____.', ['diversity', 'adversity', 'severity', 'sincerity'], 'diversity', '"diversity" çeşitlilik demektir.'],
      ['"Belgelerdeki tutarsızlık denetçilerin dikkatini çekti."', 'The ____ in the records caught the auditors’ attention.', ['discrepancy', 'dependency', 'deficiency', 'delicacy'], 'discrepancy', '"discrepancy" tutarsızlık/uyuşmazlık demektir.'],
      ['"Çalışanların özerkliği arttıkça sorumluluk bilinci de gelişir."', 'Greater employee ____ often strengthens accountability.', ['autonomy', 'anatomy', 'anomaly', 'apathy'], 'autonomy', '"autonomy" özerklik demektir.'],
      ['"Bu iki değişken arasında doğrudan bir nedensellik bağı yok."', 'There is no direct ____ link between these two variables.', ['causal', 'casual', 'cautious', 'coastal'], 'causal', '"causal link" nedensellik bağı demektir.'],
      ['"Zaman baskısı altında bile soğukkanlılığını korudu."', 'She remained ____ even under intense time pressure.', ['composed', 'imposed', 'exposed', 'opposed'], 'composed', '"composed" soğukkanlı/sakin demektir.'],
      ['"Yatırım kararı kapsamlı bir fizibilite çalışmasına dayanıyordu."', 'The investment rested on a ____ feasibility study.', ['comprehensive', 'apprehensive', 'repressive', 'excessive'], 'comprehensive', '"comprehensive" kapsamlı demektir.'],
      ['"Tasarım ekibi gereksiz adımları eleyerek süreci sadeleştirdi."', 'The design team ____ the process by removing extra steps.', ['streamlined', 'sidelined', 'underlined', 'outlined'], 'streamlined', '"streamline" sadeleştirip hızlandırmak demektir.'],
      ['"İklim değişikliği tarımsal verimliliği doğrudan tehdit ediyor."', 'Climate change poses a direct threat to agricultural ____.', ['yield', 'shield', 'field', 'wield'], 'yield', '"agricultural yield" tarımsal verim demektir.'],
      ['"Görüşmelerin tıkanmaması için ara bulucu devreye girdi."', 'A mediator stepped in to break the ____.', ['deadlock', 'deadline', 'headlong', 'backdrop'], 'deadlock', '"break the deadlock" tıkanıklığı aşmak demektir.'],
      ['"Bu hipotez bağımsız laboratuvarlarca henüz doğrulanmadı."', 'This hypothesis has yet to be ____ by independent labs.', ['verified', 'terrified', 'clarified', 'magnified'], 'verified', '"verify" doğrulamak demektir.'],
      ['"Şirketin itibarını korumak için hızlı aksiyon alındı."', 'Swift action was taken to safeguard corporate ____.', ['reputation', 'repetition', 'resolution', 'resignation'], 'reputation', '"reputation" itibar demektir.'],
      ['"Teknoloji tek başına kötü eğitimin yerini tutamaz."', 'Technology alone cannot ____ for weak pedagogy.', ['substitute', 'subscribe', 'subside', 'subtract'], 'substitute', '"substitute for" yerini tutmak demektir.'],
      ['"Karar alma sürecinde tüm paydaşların görüşü alındı."', 'All ____ were consulted during the decision process.', ['stakeholders', 'sharecroppers', 'spectators', 'speculators'], 'stakeholders', '"stakeholders" paydaşlar demektir.'],
      ['"Yazarın argümanı ikna edici tarihsel örneklere dayanıyor."', 'The author’s argument rests on ____ historical cases.', ['persuasive', 'pervasive', 'evasive', 'invasive'], 'persuasive', '"persuasive" ikna edici demektir.'],
    ],
  },
  {
    tier: 'B2 High',
    weight: 8,
    items: [
      ['"Şirketin büyüme hızı son iki çeyrekte belirgin şekilde yavaşladı."', 'Growth has decelerated ____ over the past two quarters.', ['markedly', 'marginally', 'merely', 'mutually'], 'markedly', '"markedly" belirgin biçimde demektir.'],
      ['"Daha fazla açıklamaya ihtiyacınız olursa hukuk birimimize ulaşın."', '____ you need further clarification, please contact our legal desk.', ['Should', 'Would', 'Were', 'Had'], 'Should', '"Should you need..." resmi devrik koşuldur.'],
      ['"Bu iki öğretim yöntemi birbirini tamamlayıcı niteliktedir."', 'The two teaching methods are highly ____.', ['complementary', 'complimentary', 'compulsory', 'contagious'], 'complementary', '"complementary" birbirini tamamlayan demektir.'],
      ['"Politika duyurulur duyurulmaz eleştirmenler itiraz etti."', 'No sooner had the policy been announced ____ critics objected.', ['than', 'when', 'then', 'that'], 'than', '"No sooner ... than ..." kalıbıdır.'],
      ['"Veri gizliliği ve kişiselleştirme birbirini dışlayan hedefler değildir."', 'Privacy and personalization are not ____ exclusive goals.', ['mutually', 'mortally', 'mentally', 'modestly'], 'mutually', '"mutually exclusive" birbirini dışlayan demektir.'],
      ['"Titiz bir yöntem, doğrulama yanlılığının sonuçları bozmasını önler."', 'A rigorous method prevents confirmation ____ from distorting results.', ['bias', 'base', 'basis', 'brace'], 'bias', '"confirmation bias" doğrulama yanlılığı demektir.'],
      ['"Kısa vadeli başarılara odaklanmak stratejik körlüğe yol açabilir."', 'Fixating on short-term wins can create strategic ____ spots.', ['blind', 'blank', 'blunt', 'bleak'], 'blind', '"blind spots" kör noktalar demektir.'],
      ['"Sunulan veriler başlangıçtaki varsayımı tamamen geçersiz kıldı."', 'The newly released figures ____ the initial assumption.', ['invalidated', 'illuminated', 'illustrated', 'immigrated'], 'invalidated', '"invalidate" geçersiz kılmak demektir.'],
      ['"Mevzuat değişiklikleri sınır ötesi ticareti kolaylaştırdı."', 'Regulatory reforms ____ cross-border commerce.', ['facilitated', 'fabricated', 'fascinated', 'fluctuated'], 'facilitated', '"facilitate" kolaylaştırmak demektir.'],
      ['"Konferans konuşmacısı teorik tartışmaları pratik örneklerle birleştirdi."', 'The keynote speaker ____ theory with practical cases.', ['blended', 'branded', 'blinded', 'bounded'], 'blended', '"blend X with Y" harmanlamak demektir.'],
      ['"Ekonomistler enflasyonun kademeli olarak düşeceğini öngörüyor."', 'Economists project a ____ decline in inflation.', ['gradual', 'grateful', 'graceful', 'gracious'], 'gradual', '"gradual decline" kademeli düşüş demektir.'],
      ['"Bu araştırmanın bulguları geniş bir nüfusa genellenemez."', 'These findings cannot be ____ to the broader population.', ['generalized', 'generated', 'gestured', 'governed'], 'generalized', '"generalize to" genellemek demektir.'],
      ['"Yeni nesil piller enerji yoğunluğunu önemli ölçüde artırıyor."', 'Next-generation batteries ____ boost energy density.', ['substantially', 'superficially', 'suspiciously', 'subconsciously'], 'substantially', '"substantially" önemli ölçüde demektir.'],
      ['"İki taraf arasındaki görüşmeler karşılıklı tavizlerle sonuçlandı."', 'Talks concluded with ____ concessions from both sides.', ['reciprocal', 'residual', 'rhetorical', 'redundant'], 'reciprocal', '"reciprocal" karşılıklı demektir.'],
      ['"Bilimsel şüphecilik sağlıklı araştırmanın temel taşıdır."', 'Healthy skepticism is the ____ of sound inquiry.', ['cornerstone', 'milestone', 'touchstone', 'tombstone'], 'cornerstone', '"cornerstone" temel taşı demektir.'],
      ['"Proje kapsamındaki beklenmedik genişleme ek bütçe gerektirdi."', 'Unexpected scope ____ necessitated an additional budget.', ['creep', 'crawl', 'crash', 'crisp'], 'creep', '"scope creep" kapsam kayması/genişlemesi demektir.'],
      ['"Yüksek devir oranı kurumsal hafızanın aşınmasına yol açar."', 'High staff turnover ____ institutional memory.', ['erodes', 'evades', 'erupts', 'evokes'], 'erodes', '"erode" aşındırmak demektir.'],
      ['"Makale, kentsel dönüşümün sosyal etkilerini eleştirel biçimde inceliyor."', 'The article ____ examines the social impact of renewal.', ['critically', 'crucially', 'chronically', 'casually'], 'critically', '"critically examine" eleştirel incelemek demektir.'],
      ['"Yazar kendi tezini güçlendirmek için zıt görüşlere de yer veriyor."', 'The author acknowledges ____ arguments to strengthen her thesis.', ['counter', 'cluster', 'clutter', 'chapter'], 'counter', '"counter-arguments" karşı argümanlar demektir.'],
      ['"Küresel ısınma kıyı ekosistemlerini geri dönülmez biçimde değiştiriyor."', 'Warming is causing ____ shifts in coastal ecosystems.', ['irreversible', 'irrelevant', 'irritable', 'irrational'], 'irreversible', '"irreversible" geri döndürülemez demektir.'],
      ['"Bu alandaki hızlı ilerleme etik standartların güncellenmesini zorunlu kılıyor."', 'Rapid advances ____ updating our ethical guidelines.', ['necessitate', 'hesitate', 'meditate', 'negotiate'], 'necessitate', '"necessitate" zorunlu kılmak demektir.'],
      ['"Belgelenmiş kanıtlar olmadan bu iddiayı doğrulamak mümkün değil."', 'Without ____ evidence, the claim cannot be substantiated.', ['corroborating', 'collaborating', 'commemorating', 'complicating'], 'corroborating', '"corroborating evidence" destekleyici kanıt demektir.'],
      ['"Sistemdeki darboğazlar üretim kapasitesini kısıtlıyor."', 'Operational ____ are constraining overall output.', ['bottlenecks', 'benchmarks', 'backlogs', 'blueprints'], 'bottlenecks', '"bottleneck" darboğaz demektir.'],
    ],
  },
  {
    tier: 'C1 Low',
    weight: 9,
    items: [
      ['"Bu geçici çözüm sorunun altta yatan nedenini ele almıyor."', 'This stopgap fails to address the ____ cause of the crisis.', ['underlying', 'undertaking', 'undergoing', 'understating'], 'underlying', '"underlying cause" temel neden demektir.'],
      ['"Sunuma henüz başlamıştı ki yangın alarmı çaldı."', 'Scarcely ____ the presentation when the fire alarm went off.', ['had he begun', 'he had begun', 'did he began', 'was he begin'], 'had he begun', '"Scarcely" devrik Past Perfect gerektirir.'],
      ['"Tanığın ifadesi fiziksel delillerle tamamen tutarlıydı."', 'The witness account was entirely ____ with the physical evidence.', ['consistent', 'corroborated', 'correlated', 'conducive'], 'consistent', '"consistent with" ile tutarlı demektir.'],
      ['"Hükümet sübvansiyonları çekseydi kırsal klinikler zorlanırdı."', 'Were the government ____ subsidies, rural clinics would struggle.', ['to withdraw', 'withdrawing', 'withdrew', 'withdraws'], 'to withdraw', '"Were + özne + to V1" Type 2 devrik koşuludur.'],
      ['"Tarihçi modern değerleri antik kurumlara yansıtmaya karşı uyardı."', 'The historian cautioned against ____ modern values onto antiquity.', ['projecting', 'protecting', 'protesting', 'providing'], 'projecting', '"project onto" yansıtmak demektir.'],
      ['"Şehir plancıları büyümeyi ekolojik dayanıklılıkla uzlaştırmalıdır."', 'Planners must ____ rapid growth with ecological resilience.', ['reconcile', 'recollect', 'reconsider', 'reconstruct'], 'reconcile', '"reconcile X with Y" uzlaştırmak demektir.'],
      ['"Teknoloji tek başına kurumsal kültürdeki eksiklikleri telafi edemez."', 'Technology cannot ____ for deep-seated cultural deficits.', ['compensate', 'contemplate', 'consolidate', 'confiscate'], 'compensate', '"compensate for" telafi etmek demektir.'],
      ['"Araştırma, gelir eşitsizliği ile sosyal hareketlilik arasındaki bağı inceliyor."', 'The study probes the nexus between inequality and social ____.', ['mobility', 'modality', 'morality', 'mortality'], 'mobility', '"social mobility" sosyal hareketlilik demektir.'],
      ['"Yönetmelikteki ince boşluklar istenmeyen istismarlara kapı araladı."', 'Subtle ____ in the statute invited unintended exploitation.', ['loopholes', 'landmarks', 'landslides', 'lifelines'], 'loopholes', '"loophole" yasal boşluk demektir.'],
      ['"Makale, bilimsel devrimlerin doğrusal değil sıçramalı ilerlediğini savunuyor."', 'The essay argues that science advances through paradigm ____.', ['shifts', 'shafts', 'shelves', 'shields'], 'shifts', '"paradigm shift" paradigma değişimi demektir.'],
      ['"Görünüşte önemsiz bu detay davanın seyrini tamamen değiştirdi."', 'This seemingly ____ detail altered the trajectory of the trial.', ['inconsequential', 'indispensable', 'incomprehensible', 'incontrovertible'], 'inconsequential', '"inconsequential" önemsiz demektir.'],
      ['"Küresel finans piyasaları jeopolitik sarsıntılara karşı hassastır."', 'Global markets remain acutely ____ to geopolitical shocks.', ['susceptible', 'sustainable', 'substantial', 'superfluous'], 'susceptible', '"susceptible to" karşı duyarlı/savunmasız demektir.'],
      ['"Denetim komitesi mali tablolardaki usulsüzlükleri açığa çıkardı."', 'The audit panel ____ systemic irregularities in the ledger.', ['uncovered', 'underwent', 'underlined', 'undertook'], 'uncovered', '"uncover" açığa çıkarmak demektir.'],
      ['"Felsefi tartışma kesin bir uzlaşı sağlanamadan sona erdi."', 'The philosophical symposium ended without reaching a ____.', ['consensus', 'consequence', 'constituency', 'contingency'], 'consensus', '"consensus" uzlaşı demektir.'],
      ['"Aşırı bürokrasi yenilikçi girişimlerin hızını kesmektedir."', 'Excessive bureaucracy ____ innovative entrepreneurship.', ['stifles', 'stumbles', 'startles', 'sparkles'], 'stifles', '"stifle" boğmak/engellemek demektir.'],
      ['"İstatistiksel anomali ölçüm cihazındaki kalibrasyon hatasından kaynaklandı."', 'The statistical ____ stemmed from a calibration error.', ['anomaly', 'analogy', 'autonomy', 'apology'], 'anomaly', '"anomaly" aykırılık/sapma demektir.'],
      ['"Sözlü gelenek, yazılı kayıtların olmadığı dönemlere ışık tutar."', 'Oral tradition ____ periods lacking written archives.', ['illuminates', 'eliminates', 'imitates', 'isolates'], 'illuminates', '"illuminate" aydınlatmak/ışık tutmak demektir.'],
      ['"Üst düzey yöneticiler kısa vadeli baskılara direnç göstermelidir."', 'Executives must resist ____ to short-term market pressures.', ['capitulating', 'calculating', 'circulating', 'cultivating'], 'capitulating', '"capitulate to" boyun eğmek demektir.'],
      ['"Bu iki teori farklı öncüllerden yola çıksa da aynı sonuca varıyor."', 'Though derived from distinct ____, both theories converge.', ['premises', 'promises', 'practices', 'prejudices'], 'premises', '"premise" öncül demektir.'],
      ['"Çalışanların bağlılığını güçlendirmek için şeffaf terfi ölçütleri kondu."', 'Transparent promotion criteria were ____ to bolster retention.', ['instituted', 'instructed', 'insulted', 'inspected'], 'instituted', '"institute" yürürlüğe koymak demektir.'],
      ['"Aşırı uzmanlaşma farklı disiplinler arası diyaloğu zorlaştırabilir."', 'Hyper-specialization can impede ____ dialogue.', ['interdisciplinary', 'intermittent', 'intermediate', 'interchangeable'], 'interdisciplinary', '"interdisciplinary" disiplinlerarası demektir.'],
      ['"Müzakereci her iki tarafın da temel kaygılarını titizlikle dinledi."', 'The negotiator listened ____ to both parties’ core concerns.', ['attentively', 'arbitrarily', 'adversely', 'ambiguously'], 'attentively', '"attentively" dikkatle demektir.'],
      ['"Raporun dili nesnel ve duygusal abartıdan tamamen uzaktı."', 'The report’s tone was measured and devoid of ____.', ['hyperbole', 'hierarchy', 'harmony', 'hospitality'], 'hyperbole', '"hyperbole" abartı demektir.'],
    ],
  },
  {
    tier: 'C1 Mid',
    weight: 10,
    items: [
      ['"Dijital otomasyon neredeyse her sektörde yaygın hale geldi."', 'Digital automation has become ____ across nearly every industry.', ['ubiquitous', 'unanimous', 'unwarranted', 'unobtrusive'], 'ubiquitous', '"ubiquitous" her yerde bulunan demektir.'],
      ['"Tartışmasız mali avantajlarına rağmen teklif reddedildi."', 'The proposal was rejected, ____ its undeniable financial merits.', ['for all', 'despite of', 'even though', 'in case'], 'for all', '"for all + isim öbeği" (...rağmen) C1 zıtlık yapısıdır.'],
      ['"Yüzeysel olarak benzeseler de farklı mekanizmalarla işlerler."', 'Though ____ similar, the two phenomena operate differently.', ['superficially', 'substantially', 'spontaneously', 'simultaneously'], 'superficially', '"superficially" yüzeysel olarak demektir.'],
      ['"Davanın karmaşıklığı o kadar büyüktü ki üç heyet toplandı."', 'Such ____ the complexity of the case that three panels met.', ['was', 'were', 'had', 'did'], 'was', '"Such + be + özne + that..." devrik vurgu yapısıdır.'],
      ['"Kısalık derinliğin düşmanı değil, süsten arınmanın aracıdır."', '____ forces an author to discard ornament and sharpen thought.', ['Brevity', 'Bravery', 'Brutality', 'Brevity’s'], 'Brevity', '"Brevity" özlülük/kısalık demektir.'],
      ['"Sürdürülebilir reform retoriğe değil kurumsal hesap verebilirliğe dayanır."', 'Lasting reform hinges on institutional ____ rather than rhetoric.', ['accountability', 'accessibility', 'adaptability', 'applicability'], 'accountability', '"accountability" hesap verebilirlik demektir.'],
      ['"Karmaşık bir olguyu berrak ilkelere damıtmak gerçek ustalıktır."', 'True mastery lies in ____ complexity into clear principles.', ['distilling', 'dispelling', 'disrupting', 'disputing'], 'distilling', '"distill into" özüne damıtmak demektir.'],
      ['"Eleştirmenler romanın psikolojik derinliğini ve üslup tutarlılığını övdü."', 'Critics commended the novel’s psychological ____.', ['acuity', 'apathy', 'amnesty', 'anxiety'], 'acuity', '"acuity" keskin kavrayış demektir.'],
      ['"Tarihsel bağlam göz ardı edildiğinde metnin anlamı çarpıtılır."', 'Divorced from historical context, the text is easily ____.', ['misconstrued', 'misconducted', 'miscalculated', 'misallocated'], 'misconstrued', '"misconstrue" yanlış yorumlamak demektir.'],
      ['"Yeni bulgular alandaki köklü dogmayı temelden sarstı."', 'The discovery upended long-standing ____ in the field.', ['orthodoxy', 'ornament', 'outbreak', 'outcome'], 'orthodoxy', '"orthodoxy" yerleşik öğreti/dogma demektir.'],
      ['"Politika yapıcılar kısa vadeli rahatlama ile uzun vadeli istikrar arasında kalıyor."', 'Policymakers face an ____ tension between relief and stability.', ['enduring', 'endorsing', 'enforcing', 'ensuring'], 'enduring', '"enduring tension" kalıcı gerilim demektir.'],
      ['"Sözleşmedeki muğlak ifadeler kasıtlı bir belirsizlik barındırıyor."', 'The clause retains a calculated ____ to preserve flexibility.', ['ambiguity', 'animosity', 'alacrity', 'affinity'], 'ambiguity', '"calculated ambiguity" kasıtlı muğlaklık demektir.'],
      ['"Bu iki yaklaşım birbirini dışlamak yerine sinerji yaratabilir."', 'Rather than clashing, the two models can ____ one another.', ['augment', 'abstain', 'abolish', 'abridge'], 'augment', '"augment" güçlendirmek/artırmak demektir.'],
      ['"Yüksek nitelikli iş gücünün göçü bölgesel kalkınmayı yavaşlatıyor."', 'The ____ of skilled talent slows regional development.', ['exodus', 'excess', 'excerpt', 'exile'], 'exodus', '"exodus" toplu göç/ayrılış demektir.'],
      ['"Bilimsel modelin öngörü gücü bağımsız veri setleriyle sınandı."', 'The model’s predictive power was ____ against new datasets.', ['validated', 'vacillated', 'venerated', 'vindicated'], 'validated', '"validate against" ile doğrulamak demektir.'],
      ['"İstatistiksel korelasyon tek başına nedensellik kanıtı sayılamaz."', 'Statistical correlation does not ____ establish causation.', ['in itself', 'by itself of', 'on itself', 'at itself'], 'in itself', '"in itself" kendi başına/bizatihi demektir.'],
      ['"Konuşmacı karşıt görüşleri küçümsemek yerine yapıcı biçimde yanıtladı."', 'Instead of ____ critics, she engaged with their objections.', ['disparaging', 'dispatching', 'dispersing', 'displaying'], 'disparaging', '"disparage" küçümsemek demektir.'],
      ['"Kültürel normlar zamanla sessiz ama derin bir dönüşüm geçirir."', 'Cultural norms undergo a quiet yet ____ transformation.', ['profound', 'profane', 'prolific', 'prolonged'], 'profound', '"profound" derin/köklü demektir.'],
      ['"Yazarın üslubu akademik ciddiyetle edebi zarafeti birleştiriyor."', 'Her prose marries scholarly ____ with literary grace.', ['rigor', 'rumor', 'rancor', 'radar'], 'rigor', '"scholarly rigor" akademik titizlik demektir.'],
      ['"Yeni yasa yerel yönetimlere daha geniş mali takdir yetkisi tanıyor."', 'The statute grants municipalities broader fiscal ____.', ['discretion', 'dispersion', 'dissension', 'distortion'], 'discretion', '"fiscal discretion" mali takdir yetkisi demektir.'],
      ['"Toplumun kurumsal güveni şeffaf yönetişimle yeniden inşa edilebilir."', 'Public trust can be ____ through transparent governance.', ['restored', 'restrained', 'restricted', 'resigned'], 'restored', '"restore trust" güveni yeniden tesis etmek demektir.'],
      ['"Bu argüman ikna edici görünse de temel bir mantık hatası içeriyor."', 'Though ____ persuasive, the argument contains a fallacy.', ['ostensibly', 'obsessively', 'obliquely', 'obediently'], 'ostensibly', '"ostensibly" görünüşte demektir.'],
      ['"Kapsamlı literatür taraması çalışmadaki boşluğu net biçimde ortaya koydu."', 'The literature review delineated a clear ____ in prior research.', ['lacuna', 'lagoon', 'lantern', 'latency'], 'lacuna', '"lacuna" bilimsel boşluk/eksiklik demektir.'],
    ],
  },
  {
    tier: 'C1 High',
    weight: 11,
    items: [
      ['"Taraflar arasındaki ideolojik uçurum neredeyse aşılmaz görünüyordu."', 'The ideological divide between the factions seemed almost ____.', ['insurmountable', 'insatiable', 'inadvertent', 'incidental'], 'insurmountable', '"insurmountable" aşılmaz demektir.'],
      ['"Durum ne olursa olsun komite usul hatalarını görmezden gelemez."', 'Be that ____ it may, the committee cannot overlook errors.', ['as', 'so', 'like', 'how'], 'as', '"Be that as it may" kalıplaşmış C1+ ifadedir.'],
      ['"Geçici kararname çıkmazı çözmek bir yana konumları katılaştırdı."', 'Far from resolving the impasse, the decree merely ____ both sides.', ['entrenched', 'entrusted', 'entranced', 'entitled'], 'entrenched', '"entrench" katılaştırmak/kökleştirmek demektir.'],
      ['"Eleştirmenler denemeyi keskin netliği ve dil ekonomisiyle övdü."', 'Critics praised the essay for its ____ precision.', ['trenchant', 'tentative', 'tedious', 'transient'], 'trenchant', '"trenchant" keskin ve isabetli demektir.'],
      ['"Rutin bir denetim gibi görünen süreç sistematik usulsüzlükleri açığa çıkardı."', 'What ____ to be a routine audit uncovered systemic flaws.', ['purported', 'purporting', 'was purport', 'had purport'], 'purported', '"purport to be" ...olduğu iddia edilmek/görünmek demektir.'],
      ['"Entelektüel alçakgönüllülük modellerimizin geçici doğasını kabul etmektir."', 'Humility requires acknowledging the ____ nature of our models.', ['provisional', 'provincial', 'provocative', 'proverbial'], 'provisional', '"provisional" geçici/kesinleşmemiş demektir.'],
      ['"Yazar, abartılı süslemelerden kaçınarak yoğun bir anlam elde etti."', 'By eschewing ornament, the prose achieves remarkable ____.', ['density', 'destiny', 'dignity', 'docility'], 'density', '"eschew ornament" süsten kaçınmak demektir.'],
      ['"Tarihsel analizler olayları yalnızca sonuçlarına bakarak yargılamamalıdır."', 'Analysts must beware the ____ of hindsight bias.', ['pitfalls', 'pinnacles', 'pilgrims', 'protocols'], 'pitfalls', '"pitfalls" tuzaklar/tehlikeler demektir.'],
      ['"Uzun vadeli öngörü eksikliği stratejik kaynak israfına yol açtı."', 'A lack of strategic ____ led to misallocated capital.', ['foresight', 'fortitude', 'formality', 'fragility'], 'foresight', '"foresight" öngörü/basiret demektir.'],
      ['"Çalışma, karmaşık sistemlerdeki öngörülemez geri besleme döngülerini inceliyor."', 'The paper models nonlinear ____ loops in complex systems.', ['feedback', 'fallback', 'flashback', 'fastback'], 'feedback', '"feedback loop" geri besleme döngüsü demektir.'],
      ['"Siyasi söylem çoğu zaman karmaşık gerçekleri ikili karşıtlıklara indirger."', 'Rhetoric often ____ complex realities into false binaries.', ['reduces', 'induces', 'deduces', 'seduces'], 'reduces', '"reduce X into Y" indirgemek demektir.'],
      ['"Bu yasa tasarısı ifade özgürlüğü ile kamu düzeni arasında hassas bir denge kurar."', 'The bill strikes a delicate balance without ____ core rights.', ['abridging', 'abiding', 'abolishing', 'absolving'], 'abridging', '"abridge rights" hakları kısıtlamak demektir.'],
      ['"Akademik dürüstlük karşıt kanıtların da şeffaf biçimde sunulmasını gerektirir."', 'Integrity demands reporting ____ evidence transparently.', ['disconfirming', 'disconcerting', 'discharging', 'disarming'], 'disconfirming', '"disconfirming evidence" tezi çürüten kanıt demektir.'],
      ['"Deneysel bulgular henüz kesinleşmemiş olsa da umut verici bir yön çiziyor."', 'Though still ____, the experimental findings are promising.', ['nascent', 'nefarious', 'negligent', 'nocturnal'], 'nascent', '"nascent" yeni filizlenen/başlangıç aşamasındaki demektir.'],
      ['"Kurumlar arası yetki çatışması acil müdahaleyi geciktirdi."', 'Inter-agency ____ friction delayed the emergency response.', ['jurisdictional', 'juxtaposed', 'judicious', 'jubilant'], 'jurisdictional', '"jurisdictional" yetki alanına dair demektir.'],
      ['"Yazarın ironik mesafesi metne hem zeka hem de ölçülülük kazandırıyor."', 'The author’s ironic ____ lends the essay measured restraint.', ['detachment', 'defilement', 'deference', 'defiance'], 'detachment', '"ironic detachment" ironik mesafe demektir.'],
      ['"Aşırı basitleştirme, incelikli bir tartışmanın özünü buharlaştırır."', 'Oversimplification ____ the essence of a nuanced debate.', ['evaporates', 'elevates', 'evacuates', 'evaluates'], 'evaporates', '"evaporate" buharlaştırmak/yok etmek demektir.'],
      ['"Küresel tedarik ağları verimlilik uğruna dayanıklılıktan ödün verdi."', 'Global supply chains traded resilience for lean ____.', ['efficiency', 'efficacy', 'effluence', 'eloquence'], 'efficiency', '"lean efficiency" yalın verimlilik demektir.'],
      ['"Bu felsefi metin insan eylemliliğinin sınırlarını derinlemesine sorgular."', 'The treatise interrogates the limits of human ____.', ['agency', 'urgency', 'regency', 'cogency'], 'agency', '"human agency" insan iradesi/eylemliliği demektir.'],
      ['"Sözleşmedeki bu hüküm beklenmedik mücbir sebep hallerini kapsar."', 'This provision ____ unforeseen force majeure events.', ['encompasses', 'encounters', 'encroaches', 'encumbers'], 'encompasses', '"encompass" kapsamak demektir.'],
      ['"Veri bolluğu tek başına bilgelik üretmez; yorumlama çerçevesi şarttır."', 'An ____ of data without an interpretive frame yields noise.', ['abundance', 'abeyance', 'aberrance', 'abstinence'], 'abundance', '"abundance" bolluk demektir.'],
      ['"Bu iki yaklaşım arasındaki fark yalnızca üslupta değil ontolojidedir."', 'The divergence is not merely stylistic but ____.', ['fundamental', 'ornamental', 'incremental', 'detrimental'], 'fundamental', '"fundamental" temel/köklü demektir.'],
      ['"Araştırmacı, bulguların yanlış yorumlanmasını önlemek için keskin sınırlar çizdi."', 'The scholar drew sharp ____ to prevent misinterpretation.', ['caveats', 'cavalry', 'cadence', 'caliber'], 'caveats', '"caveat" ihtiyat kaydı/uyarı demektir.'],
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

  for (const group of LEXICAL_POOL) {
    group.items.forEach((tuple, idx) => {
      const [tr, en, opts, ans, exp] = tuple;
      const code = group.tier.toLowerCase().replace(/\s+/g, '');
      const num = String(idx + 1).padStart(2, '0');
      const isCloze = idx % 3 === 1;
      const isListen = idx % 7 === 5;
      const isSpeak = idx % 9 === 7;

      const kind = isListen
        ? 'listening'
        : isSpeak
        ? 'speaking'
        : isCloze
        ? 'cloze'
        : 'multiple_choice';

      const skill: SkillKey = isListen
        ? 'listening'
        : isSpeak
        ? 'speaking'
        : isCloze
        ? 'grammar'
        : 'vocabulary';

      const fullEn = en.replace('____', ans);

      result.push({
        id: `${code}-u${num}`,
        kind,
        skill,
        tier: group.tier,
        tierWeight: group.weight,
        promptTr: isListen
          ? `Dinle ve boşluğa uygun gelen ifadeyi seç: ${tr}`
          : isSpeak
          ? `Cümleyi sesli olarak oku: ${fullEn}`
          : tr,
        promptEn: isListen ? undefined : isSpeak ? fullEn : en,
        audioText: isListen || isSpeak ? fullEn : undefined,
        options: isSpeak ? undefined : opts,
        correctAnswer: isSpeak ? fullEn : ans,
        explanationTr: exp,
      });
    });
  }

  return result;
}

export const EXTRA_PLACEMENT_QUESTIONS: PlacementQuestion[] =
  buildStructuredExtraQuestions();
