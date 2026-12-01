import { LessonUnit } from '../types/learning';

export const CURRICULUM_UNITS: LessonUnit[] = [
  {
    id: 'unit-a1',
    titleTr: 'Ünite 1: Temel İletişim ve Günlük Ritim',
    subtitleTr: 'Tanışma, günlük fiiller ve temel cümle kurulumu',
    tier: 'A1',
    ieltsBand: 'IELTS 2.0 - 2.5',
    toeflRange: 'TOEFL 10 - 20',
    lessons: [
      {
        id: 'a1-l1',
        titleTr: '1. Günlük Kelimeler ve Selamlaşma',
        focusSkill: 'vocabulary',
        xpReward: 20,
        teach: {
          titleTr: 'Temel Nezaket ve Anlama Kalıpları',
          summaryTr:
            'İngilizcede günlük sohbete başlarken özne + fiil düzeni sabittir. "I understand" (Anlıyorum) ve "I would like" (İsterim) en temel iki yapıdır.',
          keyExpressionEn: 'I would like a cup of tea, please.',
          phonetic: '/aɪ wʊd laɪk ə kʌp əv tiː pliːz/',
          examples: [
            { en: 'Good morning, how are you today?', tr: 'Günaydın, bugün nasılsınız?' },
            { en: 'Yes, I understand your question.', tr: 'Evet, sorunuzu anlıyorum.' },
          ],
        },
        exercises: [
          {
            id: 'a1-l1-e1',
            kind: 'matching',
            skill: 'vocabulary',
            tier: 'A1',
            promptTr: 'Türkçe ve İngilizce ifadeleri eşleştir.',
            correctAnswer: 'matched',
            pairs: [
              { id: 'p1', tr: 'Günaydın', en: 'Good morning' },
              { id: 'p2', tr: 'Teşekkürler', en: 'Thank you' },
              { id: 'p3', tr: 'Anlıyorum', en: 'I understand' },
              { id: 'p4', tr: 'İsterim', en: 'I would like' },
            ],
            explanationTr: 'Günlük iletişimde sık kullanılan temel kalıplar.',
            memoryTerm: {
              en: 'I understand',
              tr: 'Anlıyorum',
              phonetic: '/aɪ ˌʌndərˈstænd/',
              exampleEn: 'I understand the main idea.',
              exampleTr: 'Ana fikri anlıyorum.',
            },
          },
        ],
      },
      {
        id: 'a1-l2',
        titleTr: '2. Geniş Zaman Cümle Dizilimi',
        focusSkill: 'grammar',
        xpReward: 20,
        teach: {
          titleTr: 'Özne + Fiil + Yer + Zaman Sırası',
          summaryTr:
            'Türkçede fiil cümle sonunda yer alırken, İngilizcede özneden hemen sonra gelir: "I live in Istanbul every day."',
          keyExpressionEn: 'I live in Istanbul and study English.',
          phonetic: '/aɪ lɪv ɪn ɪˈstænbʊl/',
          examples: [
            { en: 'I drink coffee every morning.', tr: 'Her sabah kahve içerim.' },
            { en: 'We work in the city center.', tr: 'Şehir merkezinde çalışırız.' },
          ],
        },
        exercises: [
          {
            id: 'a1-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'A1',
            promptTr: 'Cümleyi kur: "İstanbul’da yaşıyorum ve her gün İngilizce çalışıyorum."',
            wordBank: ['live', 'and', 'I', 'in', 'study', 'Istanbul', 'English', 'every day'],
            correctAnswer: 'I live in Istanbul and study English every day',
            explanationTr: 'Simple Present yapısında I öznesiyle fiil yalın kalır.',
            memoryTerm: {
              en: 'every day',
              tr: 'her gün',
              phonetic: '/ˈevri deɪ/',
              exampleEn: 'I practice English every day.',
              exampleTr: 'Her gün İngilizce pratik yapıyorum.',
            },
          },
        ],
      },
      {
        id: 'a1-l3',
        titleTr: '3. Temel Dinleme ve Yer Sorma',
        focusSkill: 'listening',
        xpReward: 20,
        teach: {
          titleTr: '"Where is..." ile Yer Sorma',
          summaryTr:
            'Bir yerin konumunu sorarken "Excuse me, where is the nearest...?" kalıbı kullanılır. "nearest" en yakın demektir.',
          keyExpressionEn: 'Excuse me, where is the nearest station?',
          phonetic: '/ɪkˈskjuːz miː weər ɪz ðə ˈnɪərɪst ˈsteɪʃən/',
          examples: [
            { en: 'Where is the pharmacy?', tr: 'Eczane nerede?' },
            { en: 'It is next to the bank.', tr: 'Bankanın hemen yanında.' },
          ],
        },
        exercises: [
          {
            id: 'a1-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'A1',
            promptTr: 'Sesi dinle ve doğru İngilizce cümleyi seç.',
            audioText: 'Nice to meet you, how is your day going?',
            options: [
              'Nice to meet you, how is your day going?',
              'Nice to see you, where are you going?',
              'Good to know you, what are you doing?',
              'Glad to meet you, when are you leaving?',
            ],
            correctAnswer: 'Nice to meet you, how is your day going?',
            explanationTr: '"How is your day going?" günün nasıl geçtiğini sorar.',
          },
        ],
      },
      {
        id: 'a1-l4',
        titleTr: '4. Net Telaffuz: Kibar Sipariş',
        focusSkill: 'speaking',
        xpReward: 25,
        teach: {
          titleTr: '"Would like" Vurgusu ve Akıcılık',
          summaryTr:
            '"would" kelimesindeki "l" harfi okunmaz (/wʊd/). "a cup of" hızlı konuşmada "a cuppa" gibi bağlanır.',
          keyExpressionEn: 'I would like a cup of tea, please.',
          phonetic: '/aɪ wʊd laɪk ə kʌp əv tiː pliːz/',
          examples: [
            { en: 'I would like some water.', tr: 'Biraz su rica ederim.' },
            { en: 'Could I have the menu?', tr: 'Menüyü alabilir miyim?' },
          ],
        },
        exercises: [
          {
            id: 'a1-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'A1',
            promptTr: 'Mikrofona dokun ve cümleyi net şekilde söyle.',
            promptEn: 'I would like a cup of tea, please.',
            audioText: 'I would like a cup of tea, please.',
            correctAnswer: 'I would like a cup of tea, please.',
            explanationTr: '"I would like" yapısı nazik isteklerde temel kalıptır.',
          },
        ],
      },
      {
        id: 'a1-l5',
        titleTr: '5. Kısa Okuma ve Günlük Rutin',
        focusSkill: 'reading',
        xpReward: 25,
        teach: {
          titleTr: 'Neden Bildiren "because" Bağlacı',
          summaryTr:
            'Kısa okuma metinlerinde neden-sonuç ilişkisi "because" (çünkü) kelimesiyle kurulur.',
          keyExpressionEn: 'I take the bus because my office is far.',
          phonetic: '/aɪ teɪk ðə bʌs bɪˈkɒz maɪ ˈɒfɪs ɪz fɑːr/',
          examples: [
            { en: 'I stay home because it is cold.', tr: 'Hava soğuk olduğu için evde kalıyorum.' },
          ],
        },
        exercises: [
          {
            id: 'a1-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'A1',
            promptTr: 'Metni oku ve doğru bilgiyi seç.',
            passageEn:
              'Selin wakes up at seven every morning. She drinks tea and walks to the library because it is close to her apartment.',
            options: [
              'Selin kütüphane evine yakın olduğu için yürüyerek gider.',
              'Selin her sabah saat yedide kahve içer.',
              'Selin kütüphaneye otobüsle gider.',
              'Selin akşamları erken uyur.',
            ],
            correctAnswer: 'Selin kütüphane evine yakın olduğu için yürüyerek gider.',
            explanationTr: '"because it is close" yakın olduğu için anlamına gelir.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-a2',
    titleTr: 'Ünite 2: Geçmiş Deneyimler ve Seyahat',
    subtitleTr: 'Düzensiz fiiller, ulaşım ve günlük karşılaştırmalar',
    tier: 'A2',
    ieltsBand: 'IELTS 3.0 - 3.5',
    toeflRange: 'TOEFL 21 - 31',
    lessons: [
      {
        id: 'a2-l1',
        titleTr: '1. Seyahat Kelimeleri',
        focusSkill: 'vocabulary',
        xpReward: 25,
        teach: {
          titleTr: 'Havalimanı ve Konaklama Terimleri',
          summaryTr:
            '"delayed" (gecikmiş/rötarlı), "cancel" (iptal etmek) ve "reservation" (rezervasyon) seyahatte en sık gereken sözcüklerdir.',
          keyExpressionEn: 'Our flight was delayed by two hours.',
          phonetic: '/ˈaʊər flaɪt wəz dɪˈleɪd/',
          examples: [
            { en: 'The train was delayed due to rain.', tr: 'Tren yağmur nedeniyle gecikti.' },
          ],
        },
        exercises: [
          {
            id: 'a2-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'A2',
            promptTr: '"Uçağımız iki saat rötar yaptı." cümlesini en iyi hangisi ifade eder?',
            options: [
              'Our flight was delayed by two hours.',
              'Our flight was arrived two hours ago.',
              'Our flight was canceled for two days.',
              'Our flight was departed on time.',
            ],
            correctAnswer: 'Our flight was delayed by two hours.',
            explanationTr: '"be delayed" gecikmek anlamına gelir.',
            memoryTerm: {
              en: 'delayed',
              tr: 'gecikmiş / rötarlı',
              phonetic: '/dɪˈleɪd/',
              exampleEn: 'My flight is delayed.',
              exampleTr: 'Uçağım rötar yaptı.',
            },
          },
        ],
      },
      {
        id: 'a2-l2',
        titleTr: '2. Düzensiz Geçmiş Zaman Fiilleri',
        focusSkill: 'grammar',
        xpReward: 25,
        teach: {
          titleTr: 'Go → Went, Drink → Drank',
          summaryTr:
            'Geçmiş zamanda düzensiz fiiller "-ed" almaz, kökleri değişir. Olumlu cümlede V2 kullanılır.',
          keyExpressionEn: 'We went to Cappadocia last summer.',
          phonetic: '/wiː went tə ˌkæpəˈdoʊʃə/',
          examples: [
            { en: 'I bought the tickets yesterday.', tr: 'Biletleri dün satın aldım.' },
          ],
        },
        exercises: [
          {
            id: 'a2-l2-e1',
            kind: 'cloze',
            skill: 'grammar',
            tier: 'A2',
            promptTr: 'Geçmiş zaman fiilini doğru seç.',
            promptEn: 'We ____ to Cappadocia last summer and saw the balloons.',
            options: ['went', 'go', 'gone', 'going'],
            correctAnswer: 'went',
            explanationTr: '"go" fiilinin V2 hali "went"tir.',
          },
        ],
      },
      {
        id: 'a2-l3',
        titleTr: '3. Kibar Rica ve Yol Tarifi Dinleme',
        focusSkill: 'listening',
        xpReward: 25,
        teach: {
          titleTr: '"Could you tell me..." Dolaylı Sorular',
          summaryTr:
            'Soru kalıbını kibarlaştırmak için "Could you tell me where..." kullanılır; cümle sonundaki fiil özneyi takip eder.',
          keyExpressionEn: 'Could you tell me where the station is?',
          phonetic: '/kʊd juː tel miː weər ðə ˈsteɪʃən ɪz/',
          examples: [
            { en: 'Could you tell me when the museum opens?', tr: 'Müzenin ne zaman açıldığını söyleyebilir misiniz?' },
          ],
        },
        exercises: [
          {
            id: 'a2-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'A2',
            promptTr: 'Dinle ve doğru Türkçe karşılığı seç.',
            audioText: 'Could you tell me where the nearest train station is?',
            options: [
              'En yakın tren istasyonunun nerede olduğunu söyleyebilir misiniz?',
              'Trenin saat kaçta kalkacağını biliyor musunuz?',
              'Bu bilet bir sonraki istasyon için geçerli mi?',
              'Tren istasyonuna yürüyerek ne kadar sürer?',
            ],
            correctAnswer: 'En yakın tren istasyonunun nerede olduğunu söyleyebilir misiniz?',
            explanationTr: 'Dolaylı sorularda yardımcı fiil cümlenin sonunda kalır.',
          },
        ],
      },
      {
        id: 'a2-l4',
        titleTr: '4. Konuşma Pratiği: Tavsiye İsteme',
        focusSkill: 'speaking',
        xpReward: 30,
        teach: {
          titleTr: '"Could you recommend..." Vurgusu',
          summaryTr:
            '"recommend" (/ˌrekəˈmend/) kelimesinde vurgu son hecededir; "quiet" iki heceli okunur (/ˈkwaɪət/).',
          keyExpressionEn: 'Could you recommend a quiet restaurant near here?',
          phonetic: '/kʊd juː ˌrekəˈmend ə ˈkwaɪət ˈrestrɒnt/',
          examples: [
            { en: 'Could you recommend a good hotel?', tr: 'İyi bir otel önerebilir misiniz?' },
          ],
        },
        exercises: [
          {
            id: 'a2-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'A2',
            promptTr: 'Sesli oku: "recommend" ve "quiet" vurgularına dikkat et.',
            promptEn: 'Could you recommend a quiet restaurant near here?',
            audioText: 'Could you recommend a quiet restaurant near here?',
            correctAnswer: 'Could you recommend a quiet restaurant near here?',
            explanationTr: 'Net hece vurgusu karşı tarafın seni ilk seferde anlamasını sağlar.',
          },
        ],
      },
      {
        id: 'a2-l5',
        titleTr: '5. Mesaj Okuma ve Çıkarım',
        focusSkill: 'reading',
        xpReward: 30,
        teach: {
          titleTr: '"Take your time" ve Günlük Deyimler',
          summaryTr:
            '"Take your time" acele etme, rahat ol anlamına gelir.',
          keyExpressionEn: 'Take your time, I ordered two coffees.',
          phonetic: '/teɪk jɔːr taɪm/',
          examples: [
            { en: 'Our table is next to the window.', tr: 'Masamız pencerenin hemen yanında.' },
          ],
        },
        exercises: [
          {
            id: 'a2-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'A2',
            promptTr: 'Mesajı oku ve doğru bilgiyi seç.',
            passageEn:
              'Hi Emre, I am already at the cafe near the ferry. Take your time, I ordered two teas.',
            options: [
              'Konuşan kişi kafede iki çay sipariş etmiş ve Emre’yi bekliyor.',
              'Emre arkadaşına acele etmesini söylüyor.',
              'Kafe vapur iskelesinden çok uzakta.',
              'İkisi de kahve içmeyi tercih etmiş.',
            ],
            correctAnswer: 'Konuşan kişi kafede iki çay sipariş etmiş ve Emre’yi bekliyor.',
            explanationTr: '"already at the cafe" çoktan kafede olduğunu bildirir.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-b1',
    titleTr: 'Ünite 3: İş Hayatı, Phrasal Verbs ve Akıcılık',
    subtitleTr: 'IELTS Speaking Part 1/2 ve TOEFL günlük kampüs/iş dili',
    tier: 'B1 Mid',
    ieltsBand: 'IELTS 4.5 - 5.0',
    toeflRange: 'TOEFL 42 - 61',
    lessons: [
      {
        id: 'b1-l1',
        titleTr: '1. İş İngilizcesi Phrasal Verbs',
        focusSkill: 'vocabulary',
        xpReward: 30,
        teach: {
          titleTr: 'Put off, Figure out, Turn down',
          summaryTr:
            'Doğal İngilizcede "postpone" yerine "put off" (ertelemek), "solve" yerine "figure out" (çözmek), "reject" yerine "turn down" (reddetmek) kullanılır.',
          keyExpressionEn: 'We need to figure out this issue quickly.',
          phonetic: '/wiː niːd tə ˈfɪɡjər aʊt/',
          examples: [
            { en: 'They put off the meeting until Monday.', tr: 'Toplantıyı Pazartesiye ertelediler.' },
          ],
        },
        exercises: [
          {
            id: 'b1-l1-e1',
            kind: 'matching',
            skill: 'vocabulary',
            tier: 'B1 Mid',
            promptTr: 'İfadeleri Türkçe karşılıklarıyla eşleştir.',
            correctAnswer: 'matched',
            pairs: [
              { id: 'm1', tr: 'Ertelemek', en: 'Put off' },
              { id: 'm2', tr: 'Gözden geçirmek', en: 'Go over' },
              { id: 'm3', tr: 'Çözüm bulmak', en: 'Figure out' },
              { id: 'm4', tr: 'Reddetmek', en: 'Turn down' },
            ],
            explanationTr: 'Bu 4 phrasal verb IELTS ve TOEFL dinleme bölümlerinde çok sık geçer.',
            memoryTerm: {
              en: 'figure out',
              tr: 'çözmek / anlamak',
              phonetic: '/ˈfɪɡjər aʊt/',
              exampleEn: 'We will figure out a solution.',
              exampleTr: 'Bir çözüm bulacağız.',
            },
          },
        ],
      },
      {
        id: 'b1-l2',
        titleTr: '2. Past Perfect ve Zaman Sıralaması',
        focusSkill: 'grammar',
        xpReward: 30,
        teach: {
          titleTr: 'Geçmişin Geçmişi: had + V3',
          summaryTr:
            'Geçmişteki iki olaydan daha önce gerçekleşeni anlatmak için "had + V3" (Past Perfect) kullanılır.',
          keyExpressionEn: 'She had lived in Istanbul before she moved.',
          phonetic: '/ʃiː hæd lɪvd ɪn ɪˈstænbʊl/',
          examples: [
            { en: 'When I arrived, the train had already left.', tr: 'Ben vardığımda tren çoktan kalkmıştı.' },
          ],
        },
        exercises: [
          {
            id: 'b1-l2-e1',
            kind: 'cloze',
            skill: 'grammar',
            tier: 'B1 Mid',
            promptTr: 'Doğru zaman yapısını seç.',
            promptEn: 'She ____ in Istanbul for five years before she moved to Ankara.',
            options: ['had lived', 'has been living', 'is living', 'will live'],
            correctAnswer: 'had lived',
            explanationTr: 'Taşınmadan önceki beş yılı anlattığı için Past Perfect gerekir.',
          },
        ],
      },
      {
        id: 'b1-l3',
        titleTr: '3. İş Toplantısı Dinleme',
        focusSkill: 'listening',
        xpReward: 35,
        teach: {
          titleTr: '"Touch base" ve "Review the proposal"',
          summaryTr:
            '"touch base" kısaca iletişim kurmak / nabız yoklamak anlamına gelen yaygın bir iş deyimidir.',
          keyExpressionEn: 'Let us touch base tomorrow morning.',
          phonetic: '/let ʌs tʌtʃ beɪs təˈmɒroʊ/',
          examples: [
            { en: 'I will touch base after the meeting.', tr: 'Toplantıdan sonra seninle tekrar haberleşeceğim.' },
          ],
        },
        exercises: [
          {
            id: 'b1-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'B1 Mid',
            promptTr: 'Cümleyi dinle ve ana fikri seç.',
            audioText: 'Let us touch base tomorrow morning once you have reviewed the proposal.',
            options: [
              'Teklifi inceledikten sonra yarın sabah tekrar iletişime geçelim.',
              'Teklifi reddettiğin için yarın sabah yeni bir taslak hazırlayalım.',
              'Yarın sabah ofise gitmeden önce dosyaları teslim edelim.',
              'Bu teklifi gelecek haftaya kadar beklemeye alalım.',
            ],
            correctAnswer: 'Teklifi inceledikten sonra yarın sabah tekrar iletişime geçelim.',
            explanationTr: '"once you have reviewed" inceledikten hemen sonra demektir.',
          },
        ],
      },
      {
        id: 'b1-l4',
        titleTr: '4. Telaffuz: Schwa ve Vurgu',
        focusSkill: 'speaking',
        xpReward: 35,
        teach: {
          titleTr: '"Appreciate" Kelimesinde Vurgu',
          summaryTr:
            '"appreciate" (/əˈpriːʃieɪt/) sözcüğünde ilk hece zayıf schwa (/ə/) ile okunur; ana vurgu ikinci hecededir.',
          keyExpressionEn: 'I appreciate your feedback on the new design.',
          phonetic: '/aɪ əˈpriːʃieɪt jɔːr ˈfiːdbæk/',
          examples: [
            { en: 'We truly appreciate your support.', tr: 'Desteğinizi gerçekten takdir ediyoruz.' },
          ],
        },
        exercises: [
          {
            id: 'b1-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B1 Mid',
            promptTr: 'Kelime vurgularına dikkat ederek seslendir.',
            promptEn: 'I appreciate your feedback on the new design.',
            audioText: 'I appreciate your feedback on the new design.',
            correctAnswer: 'I appreciate your feedback on the new design.',
            explanationTr: 'Schwa sesini yumuşak geçmek konuşmayı çok daha doğal kılar.',
          },
        ],
      },
      {
        id: 'b1-l5',
        titleTr: '5. TOEFL/IELTS Kısa Metin Analizi',
        focusSkill: 'reading',
        xpReward: 35,
        teach: {
          titleTr: 'Karşılaştırmalı Paragraf Okuma',
          summaryTr:
            '"Although X, many find Y..." kalıbında ilk kısım kabul edilen bir durumu, ikinci kısım ise asıl vurguyu taşır.',
          keyExpressionEn: 'Although costly upfront, it saves money long term.',
          phonetic: '/ɔːlˈðoʊ ˈkɒstli ˈʌpfrʌnt/',
          examples: [
            { en: 'Upfront costs can be recovered within a year.', tr: 'Başlangıç maliyetleri bir yıl içinde telafi edilebilir.' },
          ],
        },
        exercises: [
          {
            id: 'b1-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'B1 Mid',
            promptTr: 'Paragrafı oku ve doğru sonucu seç.',
            passageEn:
              'Although electric bicycles cost more upfront, many commuters find they save money within a year by replacing daily fuel expenses.',
            options: [
              'Elektrikli bisikletlerin ilk maliyeti yüksek olsa da yakıt tasarrufuyla bir yılda masrafını çıkarabilir.',
              'Elektrikli bisikletler normal bisikletlerden daha yavaştır.',
              'Çalışanlar yakıt maliyetleri nedeniyle araba kullanmayı seçiyor.',
              'Bir yıl sonunda elektrikli bisiklet bakımı yakıttan pahalıdır.',
            ],
            correctAnswer: 'Elektrikli bisikletlerin ilk maliyeti yüksek olsa da yakıt tasarrufuyla bir yılda masrafını çıkarabilir.',
            explanationTr: '"upfront" peşin/başlangıç maliyeti anlamına gelir.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-b2',
    titleTr: 'Ünite 4: İkna, Zıtlık ve Akademik Argüman',
    subtitleTr: 'IELTS Band 6.0-6.5 / TOEFL 72-94 için temel yapı taşları',
    tier: 'B2 Mid',
    ieltsBand: 'IELTS 6.0 - 6.5',
    toeflRange: 'TOEFL 72 - 94',
    lessons: [
      {
        id: 'b2-l1',
        titleTr: '1. Akademik Eşdizimler (Collocations)',
        focusSkill: 'vocabulary',
        xpReward: 40,
        teach: {
          titleTr: 'Friction, Sustainable, Alignment',
          summaryTr:
            'IELTS Writing ve TOEFL Speaking’de "friction" (sürtünme/süreçteki zorluk) ve "alignment" (uyum/eşgüdüm) yüksek puan getirir.',
          keyExpressionEn: 'Good design removes friction from daily tasks.',
          phonetic: '/ˈfrɪkʃən/',
          examples: [
            { en: 'Lack of alignment slows down the team.', tr: 'Uyum eksikliği ekibi yavaşlatır.' },
          ],
        },
        exercises: [
          {
            id: 'b2-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'B2 Mid',
            promptTr: '"İki departman arasındaki uyum eksikliği gecikmeye yol açtı."',
            promptEn: 'A lack of ____ between the two departments caused the delay.',
            options: ['alignment', 'appliance', 'allowance', 'altitude'],
            correctAnswer: 'alignment',
            explanationTr: '"alignment" iş ve akademide eşgüdüm/uyum anlamına gelir.',
            memoryTerm: {
              en: 'alignment',
              tr: 'uyum / eşgüdüm',
              phonetic: '/əˈlaɪnmənt/',
              exampleEn: 'Strategic alignment drives growth.',
              exampleTr: 'Stratejik uyum büyümeyi destekler.',
            },
          },
        ],
      },
      {
        id: 'b2-l2',
        titleTr: '2. Despite vs Although Kullanımı',
        focusSkill: 'grammar',
        xpReward: 40,
        teach: {
          titleTr: 'İsim Öbeği ile Zıtlık: Despite',
          summaryTr:
            '"Although" ardından özne + fiil (tam cümle) alırken, "Despite" doğrudan isim öbeği alır: "Despite the tight budget..."',
          keyExpressionEn: 'Despite the tight budget, the product launched on time.',
          phonetic: '/dɪˈspaɪt ðə taɪt ˈbʌdʒɪt/',
          examples: [
            { en: 'Despite the rain, the match continued.', tr: 'Yağmura rağmen maç devam etti.' },
          ],
        },
        exercises: [
          {
            id: 'b2-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'B2 Mid',
            promptTr: 'Cümleyi kur: "Bütçe kısıtlı olmasına rağmen ürün zamanında çıktı."',
            wordBank: ['the', 'budget,', 'Despite', 'tight', 'launched', 'the', 'product', 'on', 'time'],
            correctAnswer: 'Despite the tight budget, the product launched on time',
            explanationTr: '"Despite" edat olduğu için isim öbeğiyle kullanılır.',
          },
        ],
      },
      {
        id: 'b2-l3',
        titleTr: '3. TOEFL Dinleme: Nüans ve Tercih',
        focusSkill: 'listening',
        xpReward: 45,
        teach: {
          titleTr: '"Rather than..." ile Karşılaştırma',
          summaryTr:
            '"Rather than + V-ing" bir seçeneği bırakıp diğerini tercih etmeyi anlatır.',
          keyExpressionEn: 'Rather than rushing, we opted to polish the product.',
          phonetic: '/ˈrɑːðər ðæn ˈrʌʃɪŋ/',
          examples: [
            { en: 'We opted to wait rather than rush.', tr: 'Acele etmek yerine beklemeyi seçtik.' },
          ],
        },
        exercises: [
          {
            id: 'b2-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'B2 Mid',
            promptTr: 'Dinlediğin cümleyi en doğru özetleyen seçeneği bul.',
            audioText: 'Rather than rushing into a premature launch, we opted to polish the core experience first.',
            options: [
              'Aceleyle erken çıkış yapmak yerine önce temel deneyimi iyileştirmeyi seçtik.',
              'Temel deneyimi atlayıp ürünü planlanandan önce yayınladık.',
              'Kullanıcı geri bildirimleri gelmeden tüm özellikleri dondurduk.',
              'Erken çıkışın maliyetini düşürmek için ekibi küçülttük.',
            ],
            correctAnswer: 'Aceleyle erken çıkış yapmak yerine önce temel deneyimi iyileştirmeyi seçtik.',
            explanationTr: '"opted to" tercih etti / seçti anlamındadır.',
          },
        ],
      },
      {
        id: 'b2-l4',
        titleTr: '4. IELTS Speaking: Görüş Bildirme',
        focusSkill: 'speaking',
        xpReward: 45,
        teach: {
          titleTr: 'Karşıtlık Tonlaması: Consistency vs Intensity',
          summaryTr:
            'IELTS Speaking Part 3’te soyut karşılaştırmalar yaparken iki anahtar kelimeyi hafifçe vurgulamak akıcılık puanını artırır.',
          keyExpressionEn: 'From my perspective, consistency matters far more than intensity.',
          phonetic: '/frɒm maɪ pərˈspektɪv/',
          examples: [
            { en: 'From my perspective, clarity comes first.', tr: 'Benim bakış açımdan netlik ilk sırada gelir.' },
          ],
        },
        exercises: [
          {
            id: 'b2-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B2 Mid',
            promptTr: 'Doğal tonlama ile sesli oku.',
            promptEn: 'From my perspective, consistency matters far more than intensity.',
            audioText: 'From my perspective, consistency matters far more than intensity.',
            correctAnswer: 'From my perspective, consistency matters far more than intensity.',
            explanationTr: '"far more than" kıyaslamayı güçlendirir.',
          },
        ],
      },
      {
        id: 'b2-l5',
        titleTr: '5. IELTS Reading: Yazarın Vurgusu',
        focusSkill: 'reading',
        xpReward: 45,
        teach: {
          titleTr: '"Rarely X; rather, Y" Kalıbı',
          summaryTr:
            'Akademik metinlerde yazar yaygın bir yanılgıyı çürütüp kendi tezini sunarken "...rarely X; rather, Y" yapısını kullanır.',
          keyExpressionEn: 'Habits rarely fail from lack of ambition; rather, from friction.',
          phonetic: '/ˈreərli feɪl/',
          examples: [
            { en: 'It falters when friction increases.', tr: 'Sürtünme arttığında aksar.' },
          ],
        },
        exercises: [
          {
            id: 'b2-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'B2 Mid',
            promptTr: 'Kısa metni oku ve yazarın vurgusunu seç.',
            passageEn:
              'Adopting a new habit rarely fails because of a lack of ambition; rather, it falters when the environment introduces unnecessary friction.',
            options: [
              'Yeni alışkanlıkların başarısız olmasının ana sebebi hırs eksikliği değil, ortamdaki gereksiz zorluklardır.',
              'Yüksek hırsa sahip kişiler çevre koşullarından bağımsız olarak her alışkanlığı sürdürür.',
              'Alışkanlık edinmek için çevreyi değiştirmek çoğu zaman gereksiz bir çabadır.',
              'Yeni bir alışkanlık yalnızca ilk birkaç günde yüksek motivasyon gerektirir.',
            ],
            correctAnswer:
              'Yeni alışkanlıkların başarısız olmasının ana sebebi hırs eksikliği değil, ortamdaki gereksiz zorluklardır.',
            explanationTr: '"rather" yapısı asıl nedeni öne çıkarır.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-c1',
    titleTr: 'Ünite 5: C1 Akademik Üslup ve Devrik Yapılar',
    subtitleTr: 'IELTS Band 7.5-8.5 / TOEFL 102+ için ileri düzey hakimiyet',
    tier: 'C1 Mid',
    ieltsBand: 'IELTS 7.5 - 8.5',
    toeflRange: 'TOEFL 102 - 117',
    lessons: [
      {
        id: 'c1-l1',
        titleTr: '1. C1 Akademik Fiiller: Mitigate & Trigger',
        focusSkill: 'vocabulary',
        xpReward: 50,
        teach: {
          titleTr: 'Etkiyi Azaltmak: Mitigate',
          summaryTr:
            '"mitigate the impact" (etkisini hafifletmek) ve "inadvertently trigger" (istemeden tetiklemek) C1 düzeyinde yüksek puanlı eşdizimlerdir.',
          keyExpressionEn: 'Regulations aim to mitigate the impact of rapid change.',
          phonetic: '/ˈmɪtɪɡeɪt ði ˈɪmpækt/',
          examples: [
            { en: 'Diversification helps mitigate risk.', tr: 'Çeşitlendirme riski hafifletmeye yardımcı olur.' },
          ],
        },
        exercises: [
          {
            id: 'c1-l1-e1',
            kind: 'cloze',
            skill: 'vocabulary',
            tier: 'C1 Mid',
            promptTr: 'C1 düzeyinde en doğal fiili seç.',
            promptEn: 'The new regulations are designed to ____ the impact of rapid urbanization.',
            options: ['mitigate', 'exaggerate', 'fabricate', 'provoke'],
            correctAnswer: 'mitigate',
            explanationTr: '"mitigate the impact" etkisini azaltmak/hafifletmek demektir.',
            memoryTerm: {
              en: 'mitigate',
              tr: 'hafifletmek / etkisini azaltmak',
              phonetic: '/ˈmɪtɪɡeɪt/',
              exampleEn: 'Trees help mitigate urban heat.',
              exampleTr: 'Ağaçlar kentsel ısıyı azaltmaya yardımcı olur.',
            },
          },
        ],
      },
      {
        id: 'c1-l2',
        titleTr: '2. Devrik Yapılar (Inversion)',
        focusSkill: 'grammar',
        xpReward: 55,
        teach: {
          titleTr: '"Only after..." ile Devrik Cümle',
          summaryTr:
            '"Only after", "Seldom", "Never" gibi ifadeler cümle başına geldiğinde ana cümle soru düzenine (yardımcı fiil + özne) döner.',
          keyExpressionEn: 'Only after reading the report did they realize the scale.',
          phonetic: '/ˈoʊnli ˈɑːftər ˈriːdɪŋ/',
          examples: [
            { en: 'Seldom have we seen such rigor.', tr: 'Böylesine bir titizliği nadiren gördük.' },
          ],
        },
        exercises: [
          {
            id: 'c1-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'C1 Mid',
            promptTr: 'Devrik cümleyi kur: "Sorunun boyutunu ancak raporu okuduktan sonra kavradılar."',
            wordBank: ['they', 'did', 'Only', 'after', 'realize', 'reading', 'the', 'report', 'the', 'scale'],
            correctAnswer: 'Only after reading the report did they realize the scale',
            explanationTr: '"Only after..." başında geldiği için "did they realize" devrik yapısı kullanılır.',
          },
        ],
      },
      {
        id: 'c1-l3',
        titleTr: '3. İleri Düzey Dinleme: Seldom Inversion',
        focusSkill: 'listening',
        xpReward: 55,
        teach: {
          titleTr: 'Olumsuz Zarf ile Vurgu',
          summaryTr:
            'Konuşmada "Seldom have we..." kalıbını duyduğunuzda cümlenin "nadiren" vurgusuyla kurulduğunu hemen yakalayın.',
          keyExpressionEn: 'Seldom have we encountered such analytical rigor.',
          phonetic: '/ˈseldəm hæv wiː ɪnˈkaʊntərd/',
          examples: [
            { en: 'Reconcile speed with rigor.', tr: 'Hızı titizlikle uzlaştırmak.' },
          ],
        },
        exercises: [
          {
            id: 'c1-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'C1 Mid',
            promptTr: 'İleri düzey cümleyi dinle ve doğru çıkarımı seç.',
            audioText: 'Seldom have we encountered a methodology that reconciles speed with such analytical rigor.',
            options: [
              'Hızı böylesine analitik bir titizlikle uzlaştıran bir yöntemle nadiren karşılaştık.',
              'Bu yöntem hızlı olsa da analitik açıdan ciddi eksiklikler barındırıyor.',
              'Analitik titizliği korumak için hızdan tamamen ödün vermemiz gerekti.',
              'Benzer yöntemlerle daha önce de pek çok kez karşılaşmıştık.',
            ],
            correctAnswer: 'Hızı böylesine analitik bir titizlikle uzlaştıran bir yöntemle nadiren karşılaştık.',
            explanationTr: '"reconcile X with Y" iki zıt gibi görünen kavramı uzlaştırmak demektir.',
          },
        ],
      },
      {
        id: 'c1-l4',
        titleTr: '4. Akademik Telaffuz ve Akıcılık',
        focusSkill: 'speaking',
        xpReward: 60,
        teach: {
          titleTr: 'İkincil Vurgu: Inevitably & Diplomacy',
          summaryTr:
            'Uzun akademik sözcüklerde ritmi bozmadan konuşmak için vurgulu heceleri netleştirin.',
          keyExpressionEn: 'Nuanced diplomacy often succeeds where rigid ultimatums fail.',
          phonetic: '/ˈnjuːɑːnst dɪˈploʊməsi/',
          examples: [
            { en: 'Nuanced approach.', tr: 'İnce ayrıntıları gözeten yaklaşım.' },
          ],
        },
        exercises: [
          {
            id: 'c1-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'C1 Mid',
            promptTr: 'Akademik ve net bir tonlamayla seslendir.',
            promptEn: 'Nuanced diplomacy often succeeds where rigid ultimatums inevitably fail.',
            audioText: 'Nuanced diplomacy often succeeds where rigid ultimatums inevitably fail.',
            correctAnswer: 'Nuanced diplomacy often succeeds where rigid ultimatums inevitably fail.',
            explanationTr: '"Nuanced" ve "inevitably" kelimelerinin net telaffuzu C1 konuşma standardıdır.',
          },
        ],
      },
      {
        id: 'c1-l5',
        titleTr: '5. C1 Okuma: Uzmanlık ve Damıtma',
        focusSkill: 'reading',
        xpReward: 60,
        teach: {
          titleTr: '"Not in X, but in Y" Karşıtlığı',
          summaryTr:
            'C1 makalelerinde yazar tanım yaparken "not in X, but in Y" yapısıyla yüzeysel algıyı eleyip özü vurgular.',
          keyExpressionEn: 'Expertise manifests in distilling complex phenomena.',
          phonetic: '/dɪˈstɪlɪŋ ˈkɒmpleks fəˈnɒmɪnə/',
          examples: [
            { en: 'Distill into clear principles.', tr: 'Net ilkelere damıtmak.' },
          ],
        },
        exercises: [
          {
            id: 'c1-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'C1 Mid',
            promptTr: 'Paragrafı oku ve temel argümanı seç.',
            passageEn:
              'True expertise manifests not in accumulating obscure terminology, but in distilling complex phenomena into principles a thoughtful novice can apply.',
            options: [
              'Gerçek uzmanlık, karmaşık olguları bilinçli bir aceminin uygulayabileceği ilkelere damıtabilmektir.',
              'Uzmanlık düzeyi yalnızca nadir teknik terimlere hakimiyetle ölçülür.',
              'Acemi öğreniciler karmaşık ilkeleri hiçbir zaman kavrayamaz.',
              'Basitleştirilmiş ilkeler uzmanlık bilgisinin değerini düşürür.',
            ],
            correctAnswer: 'Gerçek uzmanlık, karmaşık olguları bilinçli bir aceminin uygulayabileceği ilkelere damıtabilmektir.',
            explanationTr: '"distilling ... into principles" özünü çıkarıp ilkelere dönüştürmek demektir.',
          },
        ],
      },
    ],
  },
];
