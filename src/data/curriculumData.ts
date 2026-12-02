import {
  CEFR_EXAM_MAP,
  CefrTier,
  ExerciseItem,
  LessonUnit,
  MajorCefr,
  PersonalizedLesson,
} from '../types/learning';

function deterministicShuffle(words: string[], seedStr: string): string[] {
  const arr = [...words];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function enrichLesson(
  lesson: PersonalizedLesson,
  tier: CefrTier
): PersonalizedLesson {
  if (lesson.exercises.length >= 2) return lesson;
  const ex = lesson.teach.examples[0];
  if (!ex) return lesson;

  const cleanEn = ex.en.replace(/[.!?]+$/, '').trim();
  const words = cleanEn.split(/\s+/);

  const reinforcement: ExerciseItem =
    words.length >= 4 && words.length <= 11
      ? {
          id: `${lesson.id}-reinforce`,
          kind: 'word_bank',
          skill: lesson.focusSkill,
          tier,
          promptTr: `Öğrendiğin kalıbı cümleye dök: "${ex.tr}"`,
          wordBank: deterministicShuffle(words, lesson.id),
          correctAnswer: cleanEn,
          explanationTr: lesson.teach.turkishTipTr,
        }
      : {
          id: `${lesson.id}-reinforce`,
          kind: 'speaking',
          skill: 'speaking',
          tier,
          promptTr: `Öğrendiğin ifadeyi yüksek sesle tekrar et: "${ex.tr}"`,
          promptEn: ex.en,
          audioText: ex.en,
          correctAnswer: ex.en,
          explanationTr: lesson.teach.turkishTipTr,
        };

  return {
    ...lesson,
    exercises: [...lesson.exercises, reinforcement],
  };
}

function makeSubtierUnit(params: {
  id: string;
  majorLevel: MajorCefr;
  subLevel?: 'Low' | 'Mid' | 'High';
  tier: CefrTier;
  titleTr: string;
  subtitleTr: string;
  lessons: PersonalizedLesson[];
}): LessonUnit {
  const exam = CEFR_EXAM_MAP[params.tier];
  return {
    id: params.id,
    majorLevel: params.majorLevel,
    subLevel: params.subLevel,
    titleTr: params.titleTr,
    subtitleTr: params.subtitleTr,
    tier: params.tier,
    ieltsBand: `IELTS ${exam.ielts}`,
    toeflRange: `TOEFL ${exam.toefl}`,
    lessons: params.lessons.map((l) => enrichLesson(l, params.tier)),
  };
}

export const CURRICULUM_UNITS: LessonUnit[] = [
  // 1. A1
  makeSubtierUnit({
    id: 'unit-a1',
    majorLevel: 'A1',
    tier: 'A1',
    titleTr: 'A1: Temel İletişim ve Günlük Ritim',
    subtitleTr: 'Tanışma, temel fiiller ve cümle kurulumu',
    lessons: [
      {
        id: 'a1-l1',
        titleTr: 'Nezaket ve Anlama Kalıpları',
        focusSkill: 'vocabulary',
        xpReward: 20,
        teach: {
          titleTr: 'I understand & I would like',
          summaryTr:
            'Günlük iletişimde bir şeyi anladığını belirtmek için "I understand", nazikçe bir şey istemek için ise "I want" yerine "I would like" kalıbı kullanılır.',
          turkishTipTr:
            'Türkçedeki "-mek isterim" kibarlığını İngilizcede doğrudan "I would like" verir.',
          commonMistakeTr:
            'Kafede veya restoranda "I want tea" demek kaba duyulabilir; bunun yerine "I would like tea, please" kullan.',
          keyExpressionEn: 'I would like a cup of tea, please.',
          phonetic: '/aɪ wʊd laɪk ə kʌp əv tiː pliːz/',
          examples: [
            { en: 'Good morning, I understand clearly.', tr: 'Günaydın, net bir şekilde anlıyorum.' },
            { en: 'I would like a glass of water.', tr: 'Bir bardak su rica ederim.' },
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
            explanationTr: 'Günlük sohbetin en temel dört yapı taşı.',
            memoryTerm: {
              en: 'I understand',
              tr: 'Anlıyorum',
              phonetic: '/aɪ ˌʌndərˈstænd/',
              exampleEn: 'I understand your question.',
              exampleTr: 'Sorunuzu anlıyorum.',
            },
          },
        ],
      },
      {
        id: 'a1-l2',
        titleTr: 'Geniş Zaman Cümle Dizilimi',
        focusSkill: 'grammar',
        xpReward: 20,
        teach: {
          titleTr: 'Özne + Fiil + Yer + Zaman',
          summaryTr:
            'Türkçede fiil cümlenin sonunda gelir; İngilizcede ise özneden hemen sonra gelir. Yer ve zaman ifadeleri cümlenin sonuna yerleştirilir.',
          turkishTipTr:
            'Türkçe: "Ben İstanbul’da yaşıyorum" -> İngilizce: "Ben + yaşıyorum + İstanbul’da" (I live in Istanbul).',
          commonMistakeTr:
            '"I in Istanbul live" şeklinde fiili sona atma; her zaman özneden sonra fiil getir.',
          keyExpressionEn: 'I live in Istanbul and study English every day.',
          phonetic: '/aɪ lɪv ɪn ɪˈstænbʊl/',
          examples: [
            { en: 'I drink tea every morning.', tr: 'Her sabah çay içerim.' },
            { en: 'We work in Ankara.', tr: 'Ankara’da çalışırız.' },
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
            explanationTr: 'Simple Present yapısında I öznesiyle fiil ek almaz.',
          },
        ],
      },
      {
        id: 'a1-l3',
        titleTr: 'A1 Dinleme: Selamlaşma',
        focusSkill: 'listening',
        xpReward: 20,
        teach: {
          titleTr: 'Yavaş ve Net Dinleme Temeli',
          summaryTr:
            'A1 düzeyinde dinleme hızı 0.78x seviyesindedir. "How is your day going?" kalıbı "Günün nasıl geçiyor?" anlamında günlük sohbette çok yaygındır.',
          turkishTipTr:
            '"Nice to meet you" tanıştığımıza memnun oldum demektir.',
          commonMistakeTr:
            '"How are you going?" değil, "How is your day going?" veya "How are you?" kullanılır.',
          keyExpressionEn: 'Nice to meet you, how is your day going?',
          phonetic: '/naɪs tə miːt juː/',
          examples: [
            { en: 'Nice to meet you!', tr: 'Tanıştığımıza memnun oldum!' },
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
            explanationTr: '"How is your day going?" samimi bir hal hatır sorusudur.',
          },
        ],
      },
      {
        id: 'a1-l4',
        titleTr: 'Telaffuz: Sessiz "L" ve Vurgu',
        focusSkill: 'speaking',
        xpReward: 25,
        teach: {
          titleTr: '"Would" Kelimesinin Doğru Okunuşu',
          summaryTr:
            '"would" yazılır ama içindeki "l" harfi asla okunmaz; /wʊd/ şeklinde dudaklar hafif yuvarlanarak söylenir.',
          turkishTipTr:
            '"would" kelimesini "vuld" diye değil, "wud" gibi yumuşak "w" ile söyle.',
          commonMistakeTr:
            '"l" harfini seslendirmek Türk konuşmacılarda en sık görülen telaffuz hatasıdır.',
          keyExpressionEn: 'I would like a cup of tea, please.',
          phonetic: '/aɪ wʊd laɪk ə kʌp əv tiː pliːz/',
          examples: [
            { en: 'I would like some coffee.', tr: 'Biraz kahve rica ederim.' },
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
            explanationTr: '"I would like" nazik isteklerde temel kalıptır.',
          },
        ],
      },
      {
        id: 'a1-l5',
        titleTr: 'Kısa Okuma ve Neden Bağlacı',
        focusSkill: 'reading',
        xpReward: 25,
        teach: {
          titleTr: '"Because" ile Neden Açıklama',
          summaryTr:
            'Bir eylemin nedenini anlatırken "because" (çünkü) bağlacı kullanılır. Ardından tam bir cümle gelir.',
          turkishTipTr:
            'Türkçedeki "-dığı için" anlamı İngilizcede cümle ortasında "because" ile kurulur.',
          commonMistakeTr:
            '"because of" isim alır, "because" ise özne + fiil (tam cümle) alır.',
          keyExpressionEn: 'She walks because it is close.',
          phonetic: '/ʃiː wɔːks bɪˈkɒz ɪt ɪz kloʊs/',
          examples: [
            { en: 'I stay home because it is raining.', tr: 'Yağmur yağdığı için evde kalıyorum.' },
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
            explanationTr: '"because it is close" yakın olduğu için demektir.',
          },
        ],
      },
    ],
  }),

  // 2. A2
  makeSubtierUnit({
    id: 'unit-a2',
    majorLevel: 'A2',
    tier: 'A2',
    titleTr: 'A2: Seyahat ve Geçmiş Deneyimler',
    subtitleTr: 'Düzensiz fiiller, ulaşım ve dolaylı sorular',
    lessons: [
      {
        id: 'a2-l1',
        titleTr: 'Seyahat ve Ulaşım Sözlüğü',
        focusSkill: 'vocabulary',
        xpReward: 25,
        teach: {
          titleTr: 'Delayed, Canceled ve On Time',
          summaryTr:
            'Uçuş veya tren durumlarını anlatırken "be delayed" (gecikmek/rötar yapmak), "be canceled" (iptal edilmek) ve "on time" (zamanında) ifadeleri kullanılır.',
          turkishTipTr:
            '"Rötar yaptı" demek için aktif değil edilgen yapı (was delayed) kullanılır.',
          commonMistakeTr:
            '"Our flight delayed" yerine mutlaka "Our flight was delayed" de.',
          keyExpressionEn: 'Our flight was delayed by two hours.',
          phonetic: '/ˈaʊər flaɪt wəz dɪˈleɪd/',
          examples: [
            { en: 'The train arrived on time.', tr: 'Tren zamanında vardı.' },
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
              exampleEn: 'The flight was delayed.',
              exampleTr: 'Uçuş rötar yaptı.',
            },
          },
        ],
      },
      {
        id: 'a2-l2',
        titleTr: 'Düzensiz Geçmiş Zaman Fiilleri',
        focusSkill: 'grammar',
        xpReward: 25,
        teach: {
          titleTr: 'Go → Went, See → Saw',
          summaryTr:
            'Geçmiş zamanda düzensiz fiiller "-ed" almaz. Olumlu cümlede V2 (went, saw, bought) kullanılır; soru ve olumsuzda "did" geldiği için fiil yalın kalır.',
          turkishTipTr:
            '"Last summer", "yesterday", "two days ago" geçmiş zamanın en net ipuçlarıdır.',
          commonMistakeTr:
            '"We goed" veya "Did you went?" deme; soru cümlesinde "Did you go?" kullanılır.',
          keyExpressionEn: 'We went to Cappadocia last summer.',
          phonetic: '/wiː went tə ˌkæpəˈdoʊʃə/',
          examples: [
            { en: 'We saw hot air balloons at sunrise.', tr: 'Gün doğumunda sıcak hava balonlarını gördük.' },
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
        titleTr: 'A2 Dinleme: Dolaylı Yer Sorma',
        focusSkill: 'listening',
        xpReward: 25,
        teach: {
          titleTr: '"Could you tell me where... is?"',
          summaryTr:
            'Soru kalıbını kibarlaştırmak için "Could you tell me..." eklediğimizde, devamındaki soru düz cümle sırasına döner (where the station is).',
          turkishTipTr:
            'İlk kısım zaten soru olduğu için ikinci kısımda "is the station" denmez.',
          commonMistakeTr:
            '"Could you tell me where is the station?" yanlış sıralamadır; "is" sona gider.',
          keyExpressionEn: 'Could you tell me where the nearest train station is?',
          phonetic: '/kʊd juː tel miː weər ðə ˈnɪərɪst ˈsteɪʃən ɪz/',
          examples: [
            { en: 'Could you tell me when it opens?', tr: 'Ne zaman açıldığını söyleyebilir misiniz?' },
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
            explanationTr: 'Dolaylı soruda yardımcı fiil özneyi takip eder.',
          },
        ],
      },
      {
        id: 'a2-l4',
        titleTr: 'Konuşma: Tavsiye İsteme',
        focusSkill: 'speaking',
        xpReward: 30,
        teach: {
          titleTr: '"Recommend" ve "Quiet" Vurgusu',
          summaryTr:
            '"recommend" (/ˌrekəˈmend/) kelimesinde ana vurgu son hecededir. "quiet" (/ˈkwaɪət/) iki heceli okunur.',
          turkishTipTr:
            '"quiet" (sessiz) ile "quite" (oldukça) kelimelerini karıştırmamaya dikkat et.',
          commonMistakeTr:
            '"recommend me a restaurant" yerine "recommend a restaurant" demek daha doğaldır.',
          keyExpressionEn: 'Could you recommend a quiet restaurant near here?',
          phonetic: '/kʊd juː ˌrekəˈmend ə ˈkwaɪət ˈrestrɒnt/',
          examples: [
            { en: 'Can you recommend a good cafe?', tr: 'İyi bir kafe önerebilir misiniz?' },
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
            explanationTr: 'Doğru vurgu anlaşılırlığı hızla artırır.',
          },
        ],
      },
      {
        id: 'a2-l5',
        titleTr: 'Mesaj Okuma ve Günlük Deyim',
        focusSkill: 'reading',
        xpReward: 30,
        teach: {
          titleTr: '"Take your time" Anlamı',
          summaryTr:
            '"Take your time" acele etme, vaktini rahatça kullan anlamına gelir. "already" ise eylemin çoktan gerçekleştiğini bildirir.',
          turkishTipTr:
            'Arkadaşına "rahat ol, acele etme" demek istediğinde en doğal kalıptır.',
          commonMistakeTr:
            '"Take your time" zamanını almak değil, acele etmemek anlamındadır.',
          keyExpressionEn: 'Take your time, I ordered two teas.',
          phonetic: '/teɪk jɔːr taɪm/',
          examples: [
            { en: 'Take your time reading the menu.', tr: 'Menüyü rahatça incele.' },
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
  }),

  // 3. B1 Low
  makeSubtierUnit({
    id: 'unit-b1-low',
    majorLevel: 'B1',
    subLevel: 'Low',
    tier: 'B1 Low',
    titleTr: 'B1 Low: Deneyimler ve Koşul Temelleri',
    subtitleTr: 'Present Perfect, Type 1 Conditional ve günlük bağlaçlar',
    lessons: [
      {
        id: 'b1l-l1',
        titleTr: 'Artılar ve Eksiler: Pros and Cons',
        focusSkill: 'vocabulary',
        xpReward: 30,
        teach: {
          titleTr: 'Karar Verirken Eşdizimler',
          summaryTr:
            'IELTS Speaking ve Writing’de bir konunun avantaj ve dezavantajlarını anlatırken "pros and cons" ile "weigh the options" kalıpları kullanılır.',
          turkishTipTr:
            '"Pros" olumlu yanlar, "cons" olumsuz yanlar demektir.',
          commonMistakeTr:
            '"advantages and disadvantages" yerine daha doğal akış için "pros and cons" kullanabilirsin.',
          keyExpressionEn: 'We need to weigh the pros and cons.',
          phonetic: '/proʊz ənd kɒnz/',
          examples: [
            { en: 'Every city has its pros and cons.', tr: 'Her şehrin artıları ve eksileri vardır.' },
          ],
        },
        exercises: [
          {
            id: 'b1l-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'B1 Low',
            promptTr: '"Teklifi kabul etmeden önce artılarını ve eksilerini tartmalıyız."',
            promptEn: 'We need to weigh the ____ and cons before accepting.',
            options: ['pros', 'gains', 'edges', 'parts'],
            correctAnswer: 'pros',
            explanationTr: '"pros and cons" artılar ve eksiler demektir.',
            memoryTerm: {
              en: 'pros and cons',
              tr: 'artılar ve eksiler',
              phonetic: '/proʊz ənd kɒnz/',
              exampleEn: 'Let us list the pros and cons.',
              exampleTr: 'Artı ve eksileri listeleyelim.',
            },
          },
        ],
      },
      {
        id: 'b1l-l2',
        titleTr: 'Type 1 Koşul Cümleleri',
        focusSkill: 'grammar',
        xpReward: 30,
        teach: {
          titleTr: 'If + Geniş Zaman, Will + V1',
          summaryTr:
            'Gelecekte gerçekleşmesi mümkün durumlar için "If" yan cümlesi geniş zamanla (Simple Present), ana cümle ise "will" ile kurulur.',
          turkishTipTr:
            'Türkçede "Yağmur yağarsa..." derken gelecek anlamı olsa da İngilizcede "If it will rain" denmez; "If it rains" kullanılır.',
          commonMistakeTr:
            'If cümleciğinin içine asla "will" koyma.',
          keyExpressionEn: 'If it rains tomorrow, we will cancel the picnic.',
          phonetic: '/ɪf ɪt reɪnz təˈmɒroʊ/',
          examples: [
            { en: 'If you study daily, you will improve fast.', tr: 'Her gün çalışırsan hızlı gelişirsin.' },
          ],
        },
        exercises: [
          {
            id: 'b1l-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'B1 Low',
            promptTr: 'Cümleyi kur: "Eğer yarın yağmur yağarsa pikniği iptal edeceğiz."',
            wordBank: ['rains', 'cancel', 'If', 'tomorrow,', 'will', 'it', 'we', 'the', 'picnic'],
            correctAnswer: 'If it rains tomorrow, we will cancel the picnic',
            explanationTr: 'If yan cümlesinde Simple Present (rains) kullanılır.',
          },
        ],
      },
      {
        id: 'b1l-l3',
        titleTr: 'B1 Low Dinleme: Eski Alışkanlıklar',
        focusSkill: 'listening',
        xpReward: 30,
        teach: {
          titleTr: '"Used to" ile Geçmiş Alışkanlıklar',
          summaryTr:
            'Geçmişte düzenli yaptığımız ama artık bıraktığımız alışkanlıkları "used to + V1" ile anlatırız.',
          turkishTipTr:
            'Türkçedeki "-erdim / -ardım" (oynardım, giderdim) karşılığıdır.',
          commonMistakeTr:
            '"I am used to play" değil, "I used to play" kullanılır.',
          keyExpressionEn: 'I used to play basketball every weekend.',
          phonetic: '/aɪ juːst tə pleɪ/',
          examples: [
            { en: 'She used to live in Bursa.', tr: 'Eskiden Bursa’da yaşardı.' },
          ],
        },
        exercises: [
          {
            id: 'b1l-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'B1 Low',
            promptTr: 'Ses kaydını dinle ve doğru anlamı seç.',
            audioText: 'I used to play basketball every weekend when I was in high school.',
            options: [
              'Lisedeyken her hafta sonu basketbol oynardım.',
              'Liseden beri her hafta sonu basketbol oynamaya devam ediyorum.',
              'Gelecek hafta sonu lise arkadaşlarımla basketbol oynayacağım.',
              'Lisede basketbol oynamaya hiç alışamadım.',
            ],
            correctAnswer: 'Lisedeyken her hafta sonu basketbol oynardım.',
            explanationTr: '"used to" geçmişteki bitmiş alışkanlığı anlatır.',
          },
        ],
      },
      {
        id: 'b1l-l4',
        titleTr: 'Telaffuz: Peltek "TH" ve "W"',
        focusSkill: 'speaking',
        xpReward: 35,
        teach: {
          titleTr: 'Think & Work Ses Geçişleri',
          summaryTr:
            '"think" kelimesinde dil ucu üst dişlere hafifçe değerek nefes verir (/θɪŋk/). "work" kelimesinde ise dudaklar yuvarlanır (/wɜːrk/), "v" gibi okunmaz.',
          turkishTipTr:
            '"work" derken üst dişin alt dudağına değmemeli; dudaklarını "u" der gibi büz.',
          commonMistakeTr:
            '"think"i "tink" veya "sink" şeklinde okumak anlam karışıklığına yol açar.',
          keyExpressionEn: 'I think we should work together on this project.',
          phonetic: '/aɪ θɪŋk wiː ʃʊd wɜːrk təˈɡeðər/',
          examples: [
            { en: 'We work together every day.', tr: 'Her gün birlikte çalışıyoruz.' },
          ],
        },
        exercises: [
          {
            id: 'b1l-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B1 Low',
            promptTr: 'Cümleyi sesli olarak oku.',
            promptEn: 'I think we should work together on this project.',
            audioText: 'I think we should work together on this project.',
            correctAnswer: 'I think we should work together on this project.',
            explanationTr: 'TH ve W sesleri İngilizce telaffuz netliğini belirler.',
          },
        ],
      },
      {
        id: 'b1l-l5',
        titleTr: 'Okuma: Odaklanma ve Verim',
        focusSkill: 'reading',
        xpReward: 35,
        teach: {
          titleTr: '"Far more effectively than" Kıyaslaması',
          summaryTr:
            'Kısa okuma parçalarında "far more ... than" kalıbı iki yöntem arasındaki farkı güçlü biçimde vurgular.',
          turkishTipTr:
            '"far" burada "uzak" değil, "katbekat / çok daha" anlamında pekiştiricidir.',
          commonMistakeTr:
            '"far more" ifadesini mesafe sanma; derece pekiştiricisidir.',
          keyExpressionEn: 'A walk improves focus far more effectively than coffee.',
          phonetic: '/fɑːr mɔːr ɪˈfektɪvli/',
          examples: [
            { en: 'This route is far faster than the highway.', tr: 'Bu rota otoyoldan çok daha hızlıdır.' },
          ],
        },
        exercises: [
          {
            id: 'b1l-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'B1 Low',
            promptTr: 'Metni oku ve çıkarılabilecek doğru sonucu seç.',
            passageEn:
              'Taking a twenty-minute walk after lunch can improve afternoon focus far more effectively than drinking a third cup of coffee.',
            options: [
              'Öğle yemeğinden sonra kısa bir yürüyüş, öğleden sonra odaklanmayı kahveden daha iyi destekleyebilir.',
              'Günde üç fincan kahve içmek yürüyüşten daha sağlıklıdır.',
              'Öğleden sonra odaklanmak için en az bir saat yürümek gerekir.',
              'Kahve içen kişilerin yürüyüş yapmasına gerek yoktur.',
            ],
            correctAnswer:
              'Öğle yemeğinden sonra kısa bir yürüyüş, öğleden sonra odaklanmayı kahveden daha iyi destekleyebilir.',
            explanationTr: '"far more effectively" çok daha etkili biçimde demektir.',
          },
        ],
      },
    ],
  }),

  // 4. B1 Mid
  makeSubtierUnit({
    id: 'unit-b1-mid',
    majorLevel: 'B1',
    subLevel: 'Mid',
    tier: 'B1 Mid',
    titleTr: 'B1 Mid: İş Hayatı ve Phrasal Verbs',
    subtitleTr: 'Past Perfect, toplantı dili ve doğal deyimler',
    lessons: [
      {
        id: 'b1m-l1',
        titleTr: 'İş İngilizcesi Phrasal Verbs',
        focusSkill: 'vocabulary',
        xpReward: 35,
        teach: {
          titleTr: 'Put off, Figure out, Turn down',
          summaryTr:
            'Günlük iş İngilizcesinde tek kelimelik resmi fiiller yerine iki parçalı phrasal verb yapıları çok daha doğal karşılanır.',
          turkishTipTr:
            'put off = ertelemek, go over = gözden geçirmek, figure out = çözmek, turn down = reddetmek.',
          commonMistakeTr:
            'Phrasal verb edatlarını değiştirmek anlamı tamamen değiştirir (put on = giymek, put off = ertelemek).',
          keyExpressionEn: 'We need to figure out this issue before Friday.',
          phonetic: '/ˈfɪɡjər aʊt/',
          examples: [
            { en: 'Let us go over the budget together.', tr: 'Bütçeyi birlikte gözden geçirelim.' },
          ],
        },
        exercises: [
          {
            id: 'b1m-l1-e1',
            kind: 'matching',
            skill: 'vocabulary',
            tier: 'B1 Mid',
            promptTr: 'İfadeleri Türkçe anlamlarıyla eşleştir.',
            correctAnswer: 'matched',
            pairs: [
              { id: 'm1', tr: 'Ertelemek', en: 'Put off' },
              { id: 'm2', tr: 'Gözden geçirmek', en: 'Go over' },
              { id: 'm3', tr: 'Çözüm bulmak', en: 'Figure out' },
              { id: 'm4', tr: 'Reddetmek', en: 'Turn down' },
            ],
            explanationTr: 'IELTS ve TOEFL dinlemelerinde en sık çıkan dört phrasal verb.',
          },
        ],
      },
      {
        id: 'b1m-l2',
        titleTr: 'Past Perfect: Geçmişin Geçmişi',
        focusSkill: 'grammar',
        xpReward: 35,
        teach: {
          titleTr: 'Had + V3 ile Olay Sıralaması',
          summaryTr:
            'Geçmişteki iki olaydan hangisinin daha önce yaşandığını netleştirmek için önceki eylemde "had + V3" kullanılır.',
          turkishTipTr:
            '"Ankara’ya taşınmadan önce İstanbul’da 5 yıl yaşamıştı" gibi iki geçmiş katmanını ayırır.',
          commonMistakeTr:
            'İki olay aynı anda olduysa Past Perfect kullanılmaz; sadece biri diğerinden önceyse kullanılır.',
          keyExpressionEn: 'She had lived in Istanbul before she moved.',
          phonetic: '/ʃiː hæd lɪvd/',
          examples: [
            { en: 'By the time we arrived, the show had started.', tr: 'Biz vardığımızda gösteri başlamıştı.' },
          ],
        },
        exercises: [
          {
            id: 'b1m-l2-e1',
            kind: 'cloze',
            skill: 'grammar',
            tier: 'B1 Mid',
            promptTr: 'Doğru zaman yapısını seç.',
            promptEn: 'She ____ in Istanbul for five years before she moved to Ankara.',
            options: ['had lived', 'has been living', 'is living', 'will live'],
            correctAnswer: 'had lived',
            explanationTr: 'Taşınmadan önceki süreci anlattığı için Past Perfect gerekir.',
          },
        ],
      },
      {
        id: 'b1m-l3',
        titleTr: 'B1 Mid Dinleme: Toplantı İletişimi',
        focusSkill: 'listening',
        xpReward: 35,
        teach: {
          titleTr: '"Touch base" ve "Once you have..."',
          summaryTr:
            '"touch base" kısaca haberleşmek/görüşmek demektir. "once" ise "...yapar yapmaz / ...dikten sonra" anlamı taşır.',
          turkishTipTr:
            '"Once you finish" = Bitirir bitirmez.',
          commonMistakeTr:
            '"once" burada "bir kez" değil, zaman bağlacıdır.',
          keyExpressionEn: 'Let us touch base tomorrow morning.',
          phonetic: '/tʌtʃ beɪs/',
          examples: [
            { en: 'I will touch base once the report is ready.', tr: 'Rapor hazır olunca haberleşiriz.' },
          ],
        },
        exercises: [
          {
            id: 'b1m-l3-e1',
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
            explanationTr: '"touch base" kısaca görüşmek anlamındadır.',
          },
        ],
      },
      {
        id: 'b1m-l4',
        titleTr: 'Telaffuz: Schwa (/ə/) Akıcılığı',
        focusSkill: 'speaking',
        xpReward: 40,
        teach: {
          titleTr: '"Appreciate" Kelimesinde Vurgu',
          summaryTr:
            '"appreciate" (/əˈpriːʃieɪt/) sözcüğünde ilk hece zayıf okunur; güçlü vurgu ikinci hece olan "-pre-" üzerindedir.',
          turkishTipTr:
            'Vurgusuz heceleri Türkçe gibi net okumak yerine hafifçe yuvarlamak İngilizce ritmini doğal kılar.',
          commonMistakeTr:
            '"eprişieyt" yerine ilk sesi çok hafif bir "ı/e" arası schwa ile başlat.',
          keyExpressionEn: 'I appreciate your feedback on the new design.',
          phonetic: '/aɪ əˈpriːʃieɪt jɔːr ˈfiːdbæk/',
          examples: [
            { en: 'We appreciate your timely response.', tr: 'Zamanında yanıtınız için teşekkür ederiz.' },
          ],
        },
        exercises: [
          {
            id: 'b1m-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B1 Mid',
            promptTr: 'Kelime vurgularına dikkat ederek seslendir.',
            promptEn: 'I appreciate your feedback on the new design.',
            audioText: 'I appreciate your feedback on the new design.',
            correctAnswer: 'I appreciate your feedback on the new design.',
            explanationTr: 'Vurgu yerleşimi B1+ akıcılıkta belirleyicidir.',
          },
        ],
      },
      {
        id: 'b1m-l5',
        titleTr: 'Okuma: Maliyet ve Tasarruf Analizi',
        focusSkill: 'reading',
        xpReward: 40,
        teach: {
          titleTr: '"Although X, Y" Zıtlık Okuması',
          summaryTr:
            'TOEFL ve IELTS okumalarında "Although" yan cümlesi bir dezavantajı kabul eder, ana cümle ise asıl kazancı açıklar.',
          turkishTipTr:
            '"upfront" peşin/başlangıç anlamına gelir.',
          commonMistakeTr:
            '"Although" ile kurulan cümlede bir de "but" kullanma.',
          keyExpressionEn: 'Although costly upfront, it saves money within a year.',
          phonetic: '/ɔːlˈðoʊ ˈkɒstli ˈʌpfrʌnt/',
          examples: [
            { en: 'Solar panels reduce bills long term.', tr: 'Güneş panelleri uzun vadede faturaları azaltır.' },
          ],
        },
        exercises: [
          {
            id: 'b1m-l5-e1',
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
            correctAnswer:
              'Elektrikli bisikletlerin ilk maliyeti yüksek olsa da yakıt tasarrufuyla bir yılda masrafını çıkarabilir.',
            explanationTr: '"save money by replacing..." yerine koyarak tasarruf etmek demektir.',
          },
        ],
      },
    ],
  }),

  // 5. B1 High
  makeSubtierUnit({
    id: 'unit-b1-high',
    majorLevel: 'B1',
    subLevel: 'High',
    tier: 'B1 High',
    titleTr: 'B1 High: Bağlaçlar ve İş Sunumu',
    subtitleTr: 'IELTS Band 5.0 / TOEFL 52-61 geçiş becerileri',
    lessons: [
      {
        id: 'b1h-l1',
        titleTr: 'Güvenilirlik ve Erteleme',
        focusSkill: 'vocabulary',
        xpReward: 35,
        teach: {
          titleTr: 'Reliable & Put off',
          summaryTr:
            '"reliable" (güvenilir) özellikle rapor, veri ve insan tanımlarken; "put off" ise toplantı veya kararları ertelemek için kullanılır.',
          turkishTipTr:
            '"rely on" güvenmek fiilinden "reliable" sıfatı türetilir.',
          commonMistakeTr:
            '"reluctant" (isteksiz) ile "reliable" (güvenilir) kelimelerini karıştırma.',
          keyExpressionEn: 'The data in your report is reliable.',
          phonetic: '/rɪˈlaɪəbl/',
          examples: [
            { en: 'We cannot put off this decision any longer.', tr: 'Bu kararı daha fazla erteleyemeyiz.' },
          ],
        },
        exercises: [
          {
            id: 'b1h-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'B1 High',
            promptTr: '"Raporundaki veriler oldukça güvenilir görünüyor."',
            promptEn: 'The data in your report appears to be quite ____.',
            options: ['reliable', 'reluctant', 'temporary', 'fragile'],
            correctAnswer: 'reliable',
            explanationTr: '"reliable" güvenilir anlamına gelir.',
          },
        ],
      },
      {
        id: 'b1h-l2',
        titleTr: 'Edat + Gerund (Before making)',
        focusSkill: 'grammar',
        xpReward: 35,
        teach: {
          titleTr: 'Before / After + V-ing',
          summaryTr:
            'İngilizcede "before, after, without, by" gibi edatlardan sonra gelen fiil her zaman "-ing" (gerund) biçiminde yazılır.',
          turkishTipTr:
            '"Karar vermeden önce" = "before making a decision".',
          commonMistakeTr:
            '"before to make" veya "before make" hatalıdır; mutlaka "before making" kullan.',
          keyExpressionEn: 'Review your options before making a decision.',
          phonetic: '/bɪˈfɔːr ˈmeɪkɪŋ ə dɪˈsɪʒən/',
          examples: [
            { en: 'Check the figures before sending the email.', tr: 'E-postayı göndermeden önce rakamları kontrol et.' },
          ],
        },
        exercises: [
          {
            id: 'b1h-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'B1 High',
            promptTr: 'Cümleyi kur: "Kesin karar vermeden önce seçenekleri gözden geçirmeliyiz."',
            wordBank: ['making', 'should', 'We', 'review', 'before', 'a', 'options', 'our', 'decision'],
            correctAnswer: 'We should review our options before making a decision',
            explanationTr: '"before" edatından sonra fiil -ing alır.',
          },
        ],
      },
      {
        id: 'b1h-l3',
        titleTr: 'B1 High Dinleme: Teslim Baskısı',
        focusSkill: 'listening',
        xpReward: 40,
        teach: {
          titleTr: '"Even though" ve "Managed to"',
          summaryTr:
            '"Even though" (-e rağmen) güçlü bir zıtlık kurar. "managed to + V1" ise zorluğa rağmen başarmayı ifade eder.',
          turkishTipTr:
            '"managed to" sadece "yönetti" demek değildir; "güçlükle başardı" anlamı taşır.',
          commonMistakeTr:
            '"Even though"dan sonra isim öbeği değil, tam cümle gelir.',
          keyExpressionEn: 'The team managed to deliver the presentation on time.',
          phonetic: '/ˈmænɪdʒd tə dɪˈlɪvər/',
          examples: [
            { en: 'Even though it was late, we finished the task.', tr: 'Geç olmasına rağmen görevi bitirdik.' },
          ],
        },
        exercises: [
          {
            id: 'b1h-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'B1 High',
            promptTr: 'Konuşmayı dinle. Konuşmacı neyden bahsediyor?',
            audioText: 'Even though the deadline was tight, the team managed to deliver the presentation on time.',
            options: [
              'Süre kısıtlı olmasına rağmen ekip sunumu zamanında teslim etti.',
              'Ekip sunumu yetiştiremediği için teslim tarihini uzattı.',
              'Sunumun içeriği son dakikada tamamen değiştirildi.',
              'Yönetici teslim tarihini bir hafta öne çekti.',
            ],
            correctAnswer: 'Süre kısıtlı olmasına rağmen ekip sunumu zamanında teslim etti.',
            explanationTr: '"tight deadline" sıkışık teslim tarihi demektir.',
          },
        ],
      },
      {
        id: 'b1h-l4',
        titleTr: 'Konuşma: Keşke ve Dilek (I wish)',
        focusSkill: 'speaking',
        xpReward: 40,
        teach: {
          titleTr: '"I wish I had..." Kalıbı',
          summaryTr:
            'Şimdiki zamanda sahip olmadığımız bir şeyi dilerken "I wish" ardından fiilin geçmiş (V2) hali gelir: "I wish I had more time."',
          turkishTipTr:
            'Buradaki "had" geçmiş zaman anlamında değil, hayali/şimdiki dilek anlamındadır.',
          commonMistakeTr:
            '"I wish I have more time" yerine "I wish I had more time" kullanılır.',
          keyExpressionEn: 'I wish I had more time to practice English.',
          phonetic: '/aɪ wɪʃ aɪ hæd mɔːr taɪm/',
          examples: [
            { en: 'I wish I spoke Spanish fluently.', tr: 'Keşke İspanyolcayı akıcı konuşabilseydim.' },
          ],
        },
        exercises: [
          {
            id: 'b1h-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B1 High',
            promptTr: 'Doğal hızda sesli oku.',
            promptEn: 'I wish I had more time to practice English every evening.',
            audioText: 'I wish I had more time to practice English every evening.',
            correctAnswer: 'I wish I had more time to practice English every evening.',
            explanationTr: '"I wish + V2" kalıbı B1 High konuşma puanını yükseltir.',
          },
        ],
      },
      {
        id: 'b1h-l5',
        titleTr: 'Okuma: Bağlamsal Öğrenme',
        focusSkill: 'reading',
        xpReward: 40,
        teach: {
          titleTr: 'Retention ve Context Kavramları',
          summaryTr:
            '"retention" (akılda tutma) ve "distinct contexts" (farklı bağlamlar) eğitim ve bilişsel psikoloji metinlerinin temel sözcükleridir.',
          turkishTipTr:
            'Kelimeleri tek başına listelemek yerine cümle içinde görmek hatırlamayı hızlandırır.',
          commonMistakeTr:
            '"retention" kelimesini "attention" (dikkat) ile karıştırma.',
          keyExpressionEn: 'Context helps retention far better than lists.',
          phonetic: '/rɪˈtenʃən/',
          examples: [
            { en: 'Spaced repetition boosts long-term retention.', tr: 'Aralıklı tekrar uzun vadeli kalıcılığı artırır.' },
          ],
        },
        exercises: [
          {
            id: 'b1h-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'B1 High',
            promptTr: 'Metni oku ve yazarın önerisini seç.',
            passageEn:
              'When learning new vocabulary, encountering a word in three distinct contexts helps retention much better than repeating a translation list twenty times.',
            options: [
              'Bir kelimeyi farklı bağlamlarda görmek, ezber listesinden daha kalıcıdır.',
              'Çeviri listelerini yirmi kez tekrar etmek en hızlı öğrenme yöntemidir.',
              'Yeni kelimeleri sadece dinleyerek öğrenmek daha etkilidir.',
              'Kelime öğrenirken bağlam kurmak süreyi gereksiz yere uzatır.',
            ],
            correctAnswer: 'Bir kelimeyi farklı bağlamlarda görmek, ezber listesinden daha kalıcıdır.',
            explanationTr: '"distinct contexts" farklı bağlamlar demektir.',
          },
        ],
      },
    ],
  }),

  // 6. B2 Low
  makeSubtierUnit({
    id: 'unit-b2-low',
    majorLevel: 'B2',
    subLevel: 'Low',
    tier: 'B2 Low',
    titleTr: 'B2 Low: Koşul ve Çıkarım Yapıları',
    subtitleTr: 'IELTS Band 5.5 / TOEFL 62-71: Type 3 ve Adaptasyon',
    lessons: [
      {
        id: 'b2l-l1',
        titleTr: 'Adapt vs Adopt Farkı',
        focusSkill: 'vocabulary',
        xpReward: 40,
        teach: {
          titleTr: 'Uyum Sağlamak vs Benimsemek',
          summaryTr:
            '"adapt to" bir duruma/ortama uyum sağlamak, "adopt" ise bir yöntemi veya fikri benimsemek anlamına gelir.',
          turkishTipTr:
            '"adapt" ardından "to" edatı alır; "adopt" doğrudan nesne alır.',
          commonMistakeTr:
            '"adopt to the new system" yanlıştır; "adapt to the new system" doğrudur.',
          keyExpressionEn: 'The team adapted quickly to the new workflow.',
          phonetic: '/əˈdæpt/',
          examples: [
            { en: 'Companies adopt new tools to adapt to change.', tr: 'Şirketler değişime uyum sağlamak için yeni araçlar benimser.' },
          ],
        },
        exercises: [
          {
            id: 'b2l-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'B2 Low',
            promptTr: '"Ekip yeni iş akışına hızlıca uyum sağladı."',
            promptEn: 'The team managed to ____ quickly to the new workflow.',
            options: ['adapt', 'adopt', 'alert', 'avoid'],
            correctAnswer: 'adapt',
            explanationTr: '"adapt to" uyum sağlamak demektir.',
          },
        ],
      },
      {
        id: 'b2l-l2',
        titleTr: 'Type 3 Conditional: Geçmiş Pişmanlık',
        focusSkill: 'grammar',
        xpReward: 40,
        teach: {
          titleTr: 'If + had V3, would have V3',
          summaryTr:
            'Geçmişte yaşanmış bir olayın aksini hayal ederken (eğer erken çıksaydık kaçırmazdık) Type 3 Conditional kullanılır.',
          turkishTipTr:
            'Hem koşul hem sonuç geçmişte kalmış ve artık değiştirilemez durumdadır.',
          commonMistakeTr:
            '"If we would have left" yanlıştır; If tarafında "would" olmaz.',
          keyExpressionEn: 'If we had left earlier, we would not have missed the flight.',
          phonetic: '/ɪf wiː hæd left ˈɜːrliər/',
          examples: [
            { en: 'If I had studied harder, I would have passed.', tr: 'Daha sıkı çalışsaydım geçerdim.' },
          ],
        },
        exercises: [
          {
            id: 'b2l-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'B2 Low',
            promptTr: 'Cümleyi kur: "Daha erken çıksaydık, uçağı kaçırmazdık."',
            wordBank: ['left', 'would not', 'earlier,', 'missed', 'If', 'have', 'we', 'had', 'we', 'the', 'flight'],
            correctAnswer: 'If we had left earlier, we would not have missed the flight',
            explanationTr: 'Type 3 Conditional: If + had V3, would have V3.',
          },
        ],
      },
      {
        id: 'b2l-l3',
        titleTr: 'B2 Low Dinleme: Devrik Koşul',
        focusSkill: 'listening',
        xpReward: 40,
        teach: {
          titleTr: '"Had we known..." Yapısı',
          summaryTr:
            'Resmi ve hızlı İngilizcede "If we had known" yerine "If" atılıp "Had we known" denebilir.',
          turkishTipTr:
            'Cümlenin başında "Had + özne" duyduğunda bunun bir koşul ("-seydik") olduğunu anla.',
          commonMistakeTr:
            '"Had we known" soru değildir; sonuna soru işareti gelmez.',
          keyExpressionEn: 'Had we known earlier, we would have taken another route.',
          phonetic: '/hæd wiː noʊn/',
          examples: [
            { en: 'Had I seen the sign, I would have stopped.', tr: 'Tabelayı görseydim dururdum.' },
          ],
        },
        exercises: [
          {
            id: 'b2l-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'B2 Low',
            promptTr: 'Cümleyi dinle ve doğru Türkçe karşılığı seç.',
            audioText: 'Had we known about the delay earlier, we would have taken an alternate route.',
            options: [
              'Gecikmeyi daha önce bilseydik alternatif bir rota seçerdik.',
              'Alternatif rotaya rağmen gecikmeden kaçınamadık.',
              'Gecikme olacağını tahmin ettiğimiz için erkenden yola çıktık.',
              'Bu rota genellikle diğer yollardan daha kısa sürer.',
            ],
            correctAnswer: 'Gecikmeyi daha önce bilseydik alternatif bir rota seçerdik.',
            explanationTr: '"Had we known..." devrik Type 3 koşuludur.',
          },
        ],
      },
      {
        id: 'b2l-l4',
        titleTr: 'Telaffuz: Evaluating & Efficiency',
        focusSkill: 'speaking',
        xpReward: 45,
        teach: {
          titleTr: 'Çok Heceli İş Kelimeleri',
          summaryTr:
            '"evaluating" (/ɪˈvæljueɪtɪŋ/) ve "efficiency" (/ɪˈfɪʃənsi/) kelimelerinde ana vurgu ikinci hecededir.',
          turkishTipTr:
            '"efficiency" sonundaki "-cy" sesini net ve kısa "/si/" olarak bitir.',
          commonMistakeTr:
            '"evaluating"i "evalüeyting" değil, "i-VAL-yu-ey-ting" ritminde oku.',
          keyExpressionEn: 'We are evaluating options to improve efficiency.',
          phonetic: '/ɪˈvæljueɪtɪŋ ˈɒpʃənz/',
          examples: [
            { en: 'Energy efficiency lowers costs.', tr: 'Enerji verimliliği maliyetleri düşürür.' },
          ],
        },
        exercises: [
          {
            id: 'b2l-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B2 Low',
            promptTr: 'Akıcı vurguyla cümleyi oku.',
            promptEn: 'We are currently evaluating several options to improve efficiency.',
            audioText: 'We are currently evaluating several options to improve efficiency.',
            correctAnswer: 'We are currently evaluating several options to improve efficiency.',
            explanationTr: 'Doğal hızda vurgu yerleşimi B2 seviyesinin göstergesidir.',
          },
        ],
      },
      {
        id: 'b2l-l5',
        titleTr: 'Okuma: Müşteri Sadakati Analizi',
        focusSkill: 'reading',
        xpReward: 45,
        teach: {
          titleTr: '"Solely because of" ve "More often"',
          summaryTr:
            '"solely" yalnızca/sırf anlamına gelir. Akademik ve iş metinlerinde tek bir nedene indirgemeyi reddetmek için sık kullanılır.',
          turkishTipTr:
            '"rarely X; more often Y" yapısı gerçek nedeni ikinci bölümde açıklar.',
          commonMistakeTr:
            '"solely" kelimesini "slowly" (yavaşça) ile karıştırma.',
          keyExpressionEn: 'Users rarely leave solely because of price.',
          phonetic: '/ˈsoʊlli/',
          examples: [
            { en: 'Success depends not solely on luck.', tr: 'Başarı yalnızca şansa bağlı değildir.' },
          ],
        },
        exercises: [
          {
            id: 'b2l-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'B2 Low',
            promptTr: 'Metni oku ve çıkarımı işaretle.',
            passageEn:
              'Customers rarely abandon a product solely because of price; more often, they leave when support feels slow or impersonal.',
            options: [
              'Müşteriler çoğunlukla fiyattan ziyade yavaş veya ilgisiz destek nedeniyle ürünü bırakır.',
              'Fiyat indirimi müşteri kaybını her zaman tamamen durdurur.',
              'Müşteri desteği ürün kalitesinden daha önemsizdir.',
              'Kullanıcılar pahalı ürünlerde destek hizmeti beklemez.',
            ],
            correctAnswer:
              'Müşteriler çoğunlukla fiyattan ziyade yavaş veya ilgisiz destek nedeniyle ürünü bırakır.',
            explanationTr: '"impersonal" ilgisiz/soğuk anlamına gelir.',
          },
        ],
      },
    ],
  }),

  // 7. B2 Mid
  makeSubtierUnit({
    id: 'unit-b2-mid',
    majorLevel: 'B2',
    subLevel: 'Mid',
    tier: 'B2 Mid',
    titleTr: 'B2 Mid: İkna, Zıtlık ve Argüman',
    subtitleTr: 'IELTS Band 6.0 / TOEFL 72-83: Akademik ve iş dili',
    lessons: [
      {
        id: 'b2m-l1',
        titleTr: 'Alignment & Friction Eşdizimleri',
        focusSkill: 'vocabulary',
        xpReward: 40,
        teach: {
          titleTr: 'Kurumsal Uyum ve Süreç Zorluğu',
          summaryTr:
            '"alignment" ekipler arası eşgüdüm/uyum; "friction" ise kullanıcı veya ekip sürecindeki pürüz/sürtünme anlamına gelir.',
          turkishTipTr:
            'IELTS Writing Task 2’de "lack of alignment" çok güçlü bir neden cümlesi kurar.',
          commonMistakeTr:
            '"alignment" yerine sadece "agreement" kullanmak iş bağlamında zayıf kalabilir.',
          keyExpressionEn: 'A lack of alignment caused the delay.',
          phonetic: '/əˈlaɪnmənt/',
          examples: [
            { en: 'Good design removes unnecessary friction.', tr: 'İyi tasarım gereksiz sürtünmeyi ortadan kaldırır.' },
          ],
        },
        exercises: [
          {
            id: 'b2m-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'B2 Mid',
            promptTr: '"İki departman arasındaki uyum eksikliği gecikmeye yol açtı."',
            promptEn: 'A lack of ____ between the two departments caused the delay.',
            options: ['alignment', 'appliance', 'allowance', 'altitude'],
            correctAnswer: 'alignment',
            explanationTr: '"alignment" uyum ve eşgüdüm demektir.',
          },
        ],
      },
      {
        id: 'b2m-l2',
        titleTr: 'Despite vs Although Ayrımı',
        focusSkill: 'grammar',
        xpReward: 40,
        teach: {
          titleTr: 'İsim Öbeği ile Zıtlık',
          summaryTr:
            '"Although" ardından tam cümle alırken, "Despite" edat olduğu için ardından isim öbeği (the tight budget) veya V-ing alır.',
          turkishTipTr:
            '"Despite the fact that..." dersen tam cümle getirebilirsin, ama doğrudan isim kullanmak daha akıcıdır.',
          commonMistakeTr:
            'Asla "Despite of" deme; doğrusu sadece "Despite" ya da "In spite of"tur.',
          keyExpressionEn: 'Despite the tight budget, the product launched on time.',
          phonetic: '/dɪˈspaɪt ðə taɪt ˈbʌdʒɪt/',
          examples: [
            { en: 'Despite the heavy rain, the event continued.', tr: 'Şiddetli yağmura rağmen etkinlik devam etti.' },
          ],
        },
        exercises: [
          {
            id: 'b2m-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'B2 Mid',
            promptTr: 'Cümleyi kur: "Bütçe kısıtlı olmasına rağmen ürün zamanında çıktı."',
            wordBank: ['the', 'budget,', 'Despite', 'tight', 'launched', 'the', 'product', 'on', 'time'],
            correctAnswer: 'Despite the tight budget, the product launched on time',
            explanationTr: '"Despite" isim öbeğiyle kullanılır.',
          },
        ],
      },
      {
        id: 'b2m-l3',
        titleTr: 'B2 Mid Dinleme: Rather Than Tercihi',
        focusSkill: 'listening',
        xpReward: 45,
        teach: {
          titleTr: '"Rather than V-ing, we opted to..."',
          summaryTr:
            '"Rather than" (-mek yerine) ve "opted to" (tercih etti) bir kararın gerekçesini netleştirir.',
          turkishTipTr:
            '"premature launch" erken/olgunlaşmamış çıkış demektir.',
          commonMistakeTr:
            '"opted" kelimesini "opened" ile karıştırma; "opt to" seçmek demektir.',
          keyExpressionEn: 'Rather than rushing, we opted to polish the product.',
          phonetic: '/ˈrɑːðər ðæn ˈrʌʃɪŋ/',
          examples: [
            { en: 'Rather than guessing, test the hypothesis.', tr: 'Tahmin etmek yerine hipotezi test et.' },
          ],
        },
        exercises: [
          {
            id: 'b2m-l3-e1',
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
            explanationTr: '"opted to" tercih etti anlamındadır.',
          },
        ],
      },
      {
        id: 'b2m-l4',
        titleTr: 'IELTS Speaking: Karşıtlık Tonlaması',
        focusSkill: 'speaking',
        xpReward: 45,
        teach: {
          titleTr: 'Consistency vs Intensity',
          summaryTr:
            'IELTS Speaking Part 3’te "From my perspective" ile giriş yapıp zıt kavramları (consistency / intensity) tonlayarak vurgulamak akıcılık puanını artırır.',
          turkishTipTr:
            '"far more than" kıyaslamayı güçlendiren doğal bir bağlaçtır.',
          commonMistakeTr:
            '"According to me" yerine "From my perspective" veya "In my view" kullan.',
          keyExpressionEn: 'From my perspective, consistency matters far more than intensity.',
          phonetic: '/kənˈsɪstənsi/',
          examples: [
            { en: 'Consistency builds lasting skill.', tr: 'Tutarlılık kalıcı beceri inşa eder.' },
          ],
        },
        exercises: [
          {
            id: 'b2m-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B2 Mid',
            promptTr: 'Doğal tonlama ile sesli oku.',
            promptEn: 'From my perspective, consistency matters far more than intensity.',
            audioText: 'From my perspective, consistency matters far more than intensity.',
            correctAnswer: 'From my perspective, consistency matters far more than intensity.',
            explanationTr: 'Karşıtlık vurgusu dinleyicinin dikkatini canlı tutar.',
          },
        ],
      },
      {
        id: 'b2m-l5',
        titleTr: 'IELTS Reading: Yazarın Tezi',
        focusSkill: 'reading',
        xpReward: 45,
        teach: {
          titleTr: '"Rarely X; rather, Y" Kalıbı',
          summaryTr:
            'Yazar yaygın bir kanıyı reddedip asıl nedeni sunarken noktalı virgül + "rather" yapısını kullanır.',
          turkishTipTr:
            '"falter" tökezlemek / aksamak anlamına gelir.',
          commonMistakeTr:
            '"rather" burada "oldukça" değil, "aksine / daha ziyade" anlamındadır.',
          keyExpressionEn: 'Habits rarely fail from lack of ambition; rather, from friction.',
          phonetic: '/ˈreərli feɪl/',
          examples: [
            { en: 'It failed not from effort, rather from timing.', tr: 'Çabadan değil, aksine zamanlamadan başarısız oldu.' },
          ],
        },
        exercises: [
          {
            id: 'b2m-l5-e1',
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
            explanationTr: '"rather" asıl nedeni öne çıkarır.',
          },
        ],
      },
    ],
  }),

  // 8. B2 High
  makeSubtierUnit({
    id: 'unit-b2-high',
    majorLevel: 'B2',
    subLevel: 'High',
    tier: 'B2 High',
    titleTr: 'B2 High: Analitik Yazım ve Nuance',
    subtitleTr: 'IELTS Band 6.5 / TOEFL 84-94: Participle ve Eşdizimler',
    lessons: [
      {
        id: 'b2h-l1',
        titleTr: 'Complementary & Compelling',
        focusSkill: 'vocabulary',
        xpReward: 45,
        teach: {
          titleTr: 'Tamamlayıcı vs İkna Edici',
          summaryTr:
            '"complementary" (e ile) birbirini tamamlayan, "compelling" ise son derece ikna edici ve güçlü anlamına gelir.',
          turkishTipTr:
            '"complimentary" (i ile) ücretsiz veya iltifat anlamındadır; karıştırma.',
          commonMistakeTr:
            '"compelling evidence" yerine "persuasive evidence" kullanılabilir ama "compelling" çok daha akademiktir.',
          keyExpressionEn: 'The two methods are highly complementary.',
          phonetic: '/ˌkɒmplɪˈmentəri/',
          examples: [
            { en: 'She presented compelling evidence.', tr: 'Son derece ikna edici kanıtlar sundu.' },
          ],
        },
        exercises: [
          {
            id: 'b2h-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'B2 High',
            promptTr: '"Bu iki öğretim yöntemi birbirini tamamlayıcı niteliktedir."',
            promptEn: 'The two teaching methods are highly ____.',
            options: ['complementary', 'complimentary', 'compulsory', 'contagious'],
            correctAnswer: 'complementary',
            explanationTr: '"complementary" birbirini tamamlayan demektir.',
          },
        ],
      },
      {
        id: 'b2h-l2',
        titleTr: 'Edilgen Participle Clause',
        focusSkill: 'grammar',
        xpReward: 45,
        teach: {
          titleTr: 'V3 ile Cümle Başlangıcı',
          summaryTr:
            '"Because the company was prompted by..." cümlesini kısaltıp doğrudan "Prompted by..., the company..." şeklinde yazabiliriz.',
          turkishTipTr:
            'Ana cümledeki özne eylemi yapan değil etkilenense V3 (Prompted) ile başlanır.',
          commonMistakeTr:
            'Özne uyumsuzluğu (dangling participle) yapmamaya dikkat et.',
          keyExpressionEn: 'Prompted by shifting demand, the firm revised its forecast.',
          phonetic: '/ˈprɒmptɪd baɪ/',
          examples: [
            { en: 'Inspired by the feedback, we rebuilt the UI.', tr: 'Geri bildirimden ilham alarak arayüzü yeniledik.' },
          ],
        },
        exercises: [
          {
            id: 'b2h-l2-e1',
            kind: 'cloze',
            skill: 'grammar',
            tier: 'B2 High',
            promptTr: 'Kısaltılmış sıfat cümleciğini tamamla.',
            promptEn: '____ by the sudden shift in demand, the firm revised its forecast.',
            options: ['Prompted', 'Prompting', 'Having prompt', 'To prompting'],
            correctAnswer: 'Prompted',
            explanationTr: 'Edilgen anlamlı kısaltmada V3 kullanılır.',
          },
        ],
      },
      {
        id: 'b2h-l3',
        titleTr: 'B2 High Dinleme: Mutually Exclusive',
        focusSkill: 'listening',
        xpReward: 50,
        teach: {
          titleTr: '"It goes without saying that..."',
          summaryTr:
            'Bu kalıp "Tartışmasız bir gerçektir ki..." anlamına gelir. "mutually exclusive" ise aynı anda var olamayan iki şey demektir.',
          turkishTipTr:
            'Listening bölümlerinde konuşmacı temel bir kabulü özetlerken bu ifadeyle başlar.',
          commonMistakeTr:
            '"without saying"i kelimesi kelimesine "söylemeden gitmek" diye çevirme.',
          keyExpressionEn: 'Privacy and convenience are not mutually exclusive.',
          phonetic: '/ˈmjuːtʃuəli ɪkˈskluːsɪv/',
          examples: [
            { en: 'Speed and quality are not mutually exclusive.', tr: 'Hız ve kalite birbirini dışlamaz.' },
          ],
        },
        exercises: [
          {
            id: 'b2h-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'B2 High',
            promptTr: 'Dinle ve konuşmacının asıl mesajını seç.',
            audioText: 'Data privacy and personalized convenience are not mutually exclusive goals.',
            options: [
              'Veri gizliliği ve kişiselleştirilmiş kolaylık birbirini dışlayan hedefler değildir.',
              'Veri gizliliğini korumak için kişiselleştirmeden tamamen vazgeçilmelidir.',
              'Kullanıcılar her zaman gizlilik yerine hızı tercih eder.',
              'Kişiselleştirme yalnızca veri paylaşımıyla mümkündür.',
            ],
            correctAnswer:
              'Veri gizliliği ve kişiselleştirilmiş kolaylık birbirini dışlayan hedefler değildir.',
            explanationTr: '"mutually exclusive" birbirini dışlayan demektir.',
          },
        ],
      },
      {
        id: 'b2h-l4',
        titleTr: 'Telaffuz: Nevertheless & Consequences',
        focusSkill: 'speaking',
        xpReward: 50,
        teach: {
          titleTr: 'Uzun Bağlaçlarda Ritim',
          summaryTr:
            '"Nevertheless" (/ˌnevərðəˈles/) bağlacında ana vurgu son hecededir; ardından kısa bir duraklama cümleye otorite katar.',
          turkishTipTr:
            '"consequences" kelimesinin sonundaki "-es" çoğul ekini net "/ɪz/" olarak seslendir.',
          commonMistakeTr:
            '"consequence" tekil ile çoğulu tonlamada yutmak.',
          keyExpressionEn: 'Nevertheless, we must evaluate the long-term consequences.',
          phonetic: '/ˌnevərðəˈles/',
          examples: [
            { en: 'Nevertheless, the benefits outweigh the risks.', tr: 'Yine de faydalar risklerden ağır basıyor.' },
          ],
        },
        exercises: [
          {
            id: 'b2h-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'B2 High',
            promptTr: 'Akıcı vurguyla cümleyi seslendir.',
            promptEn: 'Nevertheless, we need to evaluate the long-term consequences carefully.',
            audioText: 'Nevertheless, we need to evaluate the long-term consequences carefully.',
            correctAnswer: 'Nevertheless, we need to evaluate the long-term consequences carefully.',
            explanationTr: 'Doğru duraklama ve vurgu B2 High standardıdır.',
          },
        ],
      },
      {
        id: 'b2h-l5',
        titleTr: 'Okuma: Metrik Körlüğü',
        focusSkill: 'reading',
        xpReward: 50,
        teach: {
          titleTr: 'Gradual Erosion & Blind Spots',
          summaryTr:
            '"gradual erosion" (kademeli aşınma) ve "blind spots" (kör noktalar) analitik makalelerde çok sık geçer.',
          turkishTipTr:
            '"churn" iş ve teknoloji metinlerinde müşteri kaybı demektir.',
          commonMistakeTr:
            '"mask" burada maske değil, "gizlemek/örtmek" fiilidir.',
          keyExpressionEn: 'Short-term metrics can mask gradual erosion.',
          phonetic: '/ˈɡrædʒuəl ɪˈroʊʒən/',
          examples: [
            { en: 'Surface gains may mask deeper issues.', tr: 'Yüzeysel kazanımlar derin sorunları gizleyebilir.' },
          ],
        },
        exercises: [
          {
            id: 'b2h-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'B2 High',
            promptTr: 'Metni oku ve çıkarımı seç.',
            passageEn:
              'Over-optimizing for short-term metrics frequently creates blind spots, masking gradual erosion in user satisfaction until churn accelerates.',
            options: [
              'Kısa vadeli metriklere aşırı odaklanmak, kullanıcı memnuniyetindeki kademeli düşüşü gizleyebilir.',
              'Kısa vadeli metrikler müşteri kaybını önceden kesin olarak engeller.',
              'Kullanıcı memnuniyeti her zaman kısa vadeli ölçümlerle birebir paraleldir.',
              'Müşteri kaybı hızlandığında kısa vadeli metrikler hemen iyileşir.',
            ],
            correctAnswer:
              'Kısa vadeli metriklere aşırı odaklanmak, kullanıcı memnuniyetindeki kademeli düşüşü gizleyebilir.',
            explanationTr: '"masking gradual erosion" kademeli aşınmayı gizlemek demektir.',
          },
        ],
      },
    ],
  }),

  // 9. C1 Low
  makeSubtierUnit({
    id: 'unit-c1-low',
    majorLevel: 'C1',
    subLevel: 'Low',
    tier: 'C1 Low',
    titleTr: 'C1 Low: Akademik Devrik Yapılar',
    subtitleTr: 'IELTS Band 7.0 / TOEFL 95-101: Inversion ve Ambiguity',
    lessons: [
      {
        id: 'c1l-l1',
        titleTr: 'Ambiguity & Underlying Cause',
        focusSkill: 'vocabulary',
        xpReward: 50,
        teach: {
          titleTr: 'Muğlaklık ve Temel Neden',
          summaryTr:
            '"ambiguity" (belirsizlik/muğlaklık) ve "deter from" (caydırmak) C1 hukuk, ekonomi ve akademik makale dilinin vazgeçilmezleridir.',
          turkishTipTr:
            '"deter someone from doing something" = birini bir şey yapmaktan caydırmak.',
          commonMistakeTr:
            '"deter" ardından "to" değil "from + V-ing" alır.',
          keyExpressionEn: 'Regulatory ambiguity deters long-term investment.',
          phonetic: '/ˌæmbɪˈɡjuːəti/',
          examples: [
            { en: 'Clarity removes unnecessary ambiguity.', tr: 'Netlik gereksiz belirsizliği ortadan kaldırır.' },
          ],
        },
        exercises: [
          {
            id: 'c1l-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'C1 Low',
            promptTr: '"Yönetmeliklerdeki belirsizlik uzun vadeli yatırımı caydırıyor."',
            promptEn: 'Regulatory ____ has deterred several firms from committing capital.',
            options: ['ambiguity', 'amenity', 'animosity', 'autonomy'],
            correctAnswer: 'ambiguity',
            explanationTr: '"ambiguity" muğlaklık/belirsizlik demektir.',
          },
        ],
      },
      {
        id: 'c1l-l2',
        titleTr: 'Not Only... But Also Inversion',
        focusSkill: 'grammar',
        xpReward: 50,
        teach: {
          titleTr: 'Olumsuz/Kısıtlayıcı Zarf ile Devrik Cümle',
          summaryTr:
            '"Not only" cümlenin en başında yer aldığında ilk cümlecik soru düzeninde (did + özne + V1) kurulur.',
          turkishTipTr:
            'Cümle sonunda soru işareti olmaz; bu yapı yalnızca vurguyu güçlendirir.',
          commonMistakeTr:
            '"Not only the team exceeded..." şeklinde düz sıra bırakmak C1 sınavlarında puan kaybettirir.',
          keyExpressionEn: 'Not only did the team exceed targets, but it also cut waste.',
          phonetic: '/nɒt ˈoʊnli dɪd ðə tiːm/',
          examples: [
            { en: 'Not only did she finish early, but she also helped others.', tr: 'Sadece erken bitirmekle kalmadı, başkalarına da yardım etti.' },
          ],
        },
        exercises: [
          {
            id: 'c1l-l2-e1',
            kind: 'cloze',
            skill: 'grammar',
            tier: 'C1 Low',
            promptTr: 'Devrik (inversion) akademik yapıyı doğru tamamla.',
            promptEn: 'Not only ____ the budget targets, but the division also reduced waste.',
            options: [
              'did the team exceed',
              'the team exceeded',
              'had exceeded the team',
              'was the team exceed',
            ],
            correctAnswer: 'did the team exceed',
            explanationTr: '"Not only" başında yardımcı fiil özneden önce gelir.',
          },
        ],
      },
      {
        id: 'c1l-l3',
        titleTr: 'C1 Low Dinleme: Little Did Anyone',
        focusSkill: 'listening',
        xpReward: 50,
        teach: {
          titleTr: '"Little did anyone suspect..."',
          summaryTr:
            '"Little did anyone know/suspect" kimsenin aklına gelmezdi / hiç tahmin edilmiyordu anlamında C1 anlatım kalıbıdır.',
          turkishTipTr:
            'Buradaki "Little" miktar değil, "neredeyse hiç" anlamında olumsuzdur ve devrik yapı kurar.',
          commonMistakeTr:
            'Kelimesi kelimesine "küçük şüphelendi" diye çevirme.',
          keyExpressionEn: 'Little did anyone suspect the patch would change everything.',
          phonetic: '/ˈlɪtl dɪd ˈeniwʌn/',
          examples: [
            { en: 'Little did we know what awaited us.', tr: 'Bizi neyin beklediğini hiç bilmiyorduk.' },
          ],
        },
        exercises: [
          {
            id: 'c1l-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'C1 Low',
            promptTr: 'İleri düzey ifadeyi dinle ve doğru anlamı seç.',
            audioText: 'Little did anyone suspect that a minor software patch would reshape the entire workflow.',
            options: [
              'Küçük bir yazılım yamasının tüm iş akışını yeniden şekillendireceğinden neredeyse kimse şüphelenmemişti.',
              'Herkes küçük yazılım yamasının tüm sistemi değiştireceğini önceden biliyordu.',
              'Yazılım yaması küçük olduğu için iş akışı üzerinde hiçbir etkisi olmadı.',
              'Ekip iş akışını değiştirmemek için yazılım yamasını iptal etti.',
            ],
            correctAnswer:
              'Küçük bir yazılım yamasının tüm iş akışını yeniden şekillendireceğinden neredeyse kimse şüphelenmemişti.',
            explanationTr: '"Little did anyone suspect" devrik vurgu kalıbıdır.',
          },
        ],
      },
      {
        id: 'c1l-l4',
        titleTr: 'Telaffuz: Empirical & Assumption',
        focusSkill: 'speaking',
        xpReward: 55,
        teach: {
          titleTr: 'Akademik Savunma Vurguları',
          summaryTr:
            '"empirical" (/ɪmˈpɪrɪkəl/) ve "undermines" (/ˌʌndərˈmaɪnz/) sözcükleri C1 tartışmalarında tezi çürütürken kullanılır.',
          turkishTipTr:
            '"purely linear" ifadesinde "linear" üç heceli (/ˈlɪniər/) okunur.',
          commonMistakeTr:
            '"assumption" kelimesindeki "p" harfi çok hafif ya da yutulmuş okunur.',
          keyExpressionEn: 'Empirical evidence undermines that assumption.',
          phonetic: '/ɪmˈpɪrɪkəl ˈevɪdəns/',
          examples: [
            { en: 'The data undermines the linear model.', tr: 'Veriler doğrusal modeli zayıflatıyor.' },
          ],
        },
        exercises: [
          {
            id: 'c1l-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'C1 Low',
            promptTr: 'Akıcı vurgu ve duraklamalarla seslendir.',
            promptEn: 'Empirical evidence strongly undermines the assumption that growth is purely linear.',
            audioText: 'Empirical evidence strongly undermines the assumption that growth is purely linear.',
            correctAnswer: 'Empirical evidence strongly undermines the assumption that growth is purely linear.',
            explanationTr: 'Akademik kelimelerde vurgu netliği C1 standardıdır.',
          },
        ],
      },
      {
        id: 'c1l-l5',
        titleTr: 'Okuma: Algoritmik Daralma',
        focusSkill: 'reading',
        xpReward: 55,
        teach: {
          titleTr: 'Inadvertently Erode',
          summaryTr:
            '"inadvertently" istemeden/farkında olmadan, "erode" ise zamanla aşındırmak demektir.',
          turkishTipTr:
            'C1 okuma sorularında "critics caution that..." ifadesi yazarın aktardığı karşıt uyarıyı işaret eder.',
          commonMistakeTr:
            '"caution" burada isim değil "uyarmak" fiilidir.',
          keyExpressionEn: 'Narrowing exposure can inadvertently erode curiosity.',
          phonetic: '/ˌɪnədˈvɜːrtəntli ɪˈroʊd/',
          examples: [
            { en: 'Echo chambers erode open debate.', tr: 'Yankı odaları açık tartışmayı aşındırır.' },
          ],
        },
        exercises: [
          {
            id: 'c1l-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'C1 Low',
            promptTr: 'Akademik pasajı oku ve yazarın aktardığı uyarıyı belirle.',
            passageEn:
              'While algorithmic personalization increases engagement in the short run, critics caution that narrowing exposure can inadvertently erode intellectual curiosity.',
            options: [
              'Eleştirmenler, algoritmik kişiselleştirmenin içerik çeşitliliğini daraltarak entelektüel merakı aşındırabileceği uyarısında bulunuyor.',
              'Algoritmalar kısa vadede etkileşimi azaltsa da uzun vadede merakı artırır.',
              'Entelektüel merak yalnızca algoritmik öneriler sayesinde korunabilir.',
              'Kısa vadeli etkileşim artışı tüm eleştirmenler tarafından olumlu karşılanmaktadır.',
            ],
            correctAnswer:
              'Eleştirmenler, algoritmik kişiselleştirmenin içerik çeşitliliğini daraltarak entelektüel merakı aşındırabileceği uyarısında bulunuyor.',
            explanationTr: '"inadvertently erode" farkında olmadan aşındırmak demektir.',
          },
        ],
      },
    ],
  }),

  // 10. C1 Mid
  makeSubtierUnit({
    id: 'unit-c1-mid',
    majorLevel: 'C1',
    subLevel: 'Mid',
    tier: 'C1 Mid',
    titleTr: 'C1 Mid: İleri Eşdizimler ve Subjunctive',
    subtitleTr: 'IELTS Band 7.5 / TOEFL 102-109: Sofistike anlatım',
    lessons: [
      {
        id: 'c1m-l1',
        titleTr: 'Mitigate & Trigger Eşdizimleri',
        focusSkill: 'vocabulary',
        xpReward: 55,
        teach: {
          titleTr: 'Etkiyi Hafifletmek vs Tetiklemek',
          summaryTr:
            '"mitigate the impact" olumsuz etkiyi hafifletmek, "trigger unforeseen consequences" ise öngörülemeyen sonuçları tetiklemek demektir.',
          turkishTipTr:
            'IELTS Writing Task 2 sonuç paragraflarında "mitigate" yüksek puan getirir.',
          commonMistakeTr:
            '"mitigate" üzerine "down" veya "off" ekleme; doğrudan nesne alır.',
          keyExpressionEn: 'Regulations aim to mitigate the impact of urbanization.',
          phonetic: '/ˈmɪtɪɡeɪt/',
          examples: [
            { en: 'Diversifying assets helps mitigate risk.', tr: 'Varlıkları çeşitlendirmek riski hafifletir.' },
          ],
        },
        exercises: [
          {
            id: 'c1m-l1-e1',
            kind: 'cloze',
            skill: 'vocabulary',
            tier: 'C1 Mid',
            promptTr: 'C1 düzeyinde en doğal fiili seç.',
            promptEn: 'The new regulations are designed to ____ the impact of rapid urbanization.',
            options: ['mitigate', 'exaggerate', 'fabricate', 'provoke'],
            correctAnswer: 'mitigate',
            explanationTr: '"mitigate the impact" etkisini hafifletmek demektir.',
          },
        ],
      },
      {
        id: 'c1m-l2',
        titleTr: 'Only After Inversion',
        focusSkill: 'grammar',
        xpReward: 55,
        teach: {
          titleTr: 'Zaman Zarflı Devrik Yapı',
          summaryTr:
            '"Only after reading the report..." cümle başında geldiğinde ana cümle "did they realize" biçiminde devrik kurulur.',
          turkishTipTr:
            'Devrik kısım ilk cümlecikte değil, ana cümlecikte uygulanır.',
          commonMistakeTr:
            '"Only after did they read..." yanlış yere devrik koymaktır.',
          keyExpressionEn: 'Only after reading the report did they realize the scale.',
          phonetic: '/ˈoʊnli ˈɑːftər/',
          examples: [
            { en: 'Only when it stopped did we notice the noise.', tr: 'Ancak durduğunda gürültüyü fark ettik.' },
          ],
        },
        exercises: [
          {
            id: 'c1m-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'C1 Mid',
            promptTr: 'Devrik cümleyi kur: "Sorunun boyutunu ancak raporu okuduktan sonra kavradılar."',
            wordBank: ['they', 'did', 'Only', 'after', 'realize', 'reading', 'the', 'report', 'the', 'scale'],
            correctAnswer: 'Only after reading the report did they realize the scale',
            explanationTr: '"Only after..." başında ana cümle devrik olur.',
          },
        ],
      },
      {
        id: 'c1m-l3',
        titleTr: 'C1 Mid Dinleme: Seldom Inversion',
        focusSkill: 'listening',
        xpReward: 60,
        teach: {
          titleTr: '"Seldom have we..." ve Reconcile',
          summaryTr:
            '"Seldom" (nadiren) cümle başında devrik Present Perfect kurar. "reconcile X with Y" iki zıt beklentiyi uzlaştırmak demektir.',
          turkishTipTr:
            'C1 dinlemesinde 1.15x hızda olumsuz zarfı cümle başında yakalamak anlamı çözer.',
          commonMistakeTr:
            '"rigor" kelimesini "vigor" (enerji) ile karıştırma; "rigor" bilimsel titizliktir.',
          keyExpressionEn: 'Seldom have we encountered such analytical rigor.',
          phonetic: '/ˈseldəm hæv wiː/',
          examples: [
            { en: 'Reconcile speed with precision.', tr: 'Hızı hassasiyetle uzlaştırmak.' },
          ],
        },
        exercises: [
          {
            id: 'c1m-l3-e1',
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
            correctAnswer:
              'Hızı böylesine analitik bir titizlikle uzlaştıran bir yöntemle nadiren karşılaştık.',
            explanationTr: '"reconcile X with Y" uzlaştırmak demektir.',
          },
        ],
      },
      {
        id: 'c1m-l4',
        titleTr: 'Telaffuz: Nuanced & Inevitably',
        focusSkill: 'speaking',
        xpReward: 60,
        teach: {
          titleTr: 'Çok Heceli Vurgular',
          summaryTr:
            '"Nuanced" tek ya da hafif iki heceli (/ˈnjuːɑːnst/) okunur; "inevitably" (/ɪnˈevɪtəbli/) kelimesinde vurgu ikinci hecededir.',
          turkishTipTr:
            '"ultimatums" sözcüğünde "-ma-" hecesini uzatarak vurgula.',
          commonMistakeTr:
            '"inevitably"yi Türkçe heceleyerek düz okumak.',
          keyExpressionEn: 'Nuanced diplomacy succeeds where ultimatums fail.',
          phonetic: '/ˈnjuːɑːnst dɪˈploʊməsi/',
          examples: [
            { en: 'Rigid policies inevitably fail.', tr: 'Katı politikalar kaçınılmaz olarak başarısız olur.' },
          ],
        },
        exercises: [
          {
            id: 'c1m-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'C1 Mid',
            promptTr: 'Akademik ve net bir tonlamayla seslendir.',
            promptEn: 'Nuanced diplomacy often succeeds where rigid ultimatums inevitably fail.',
            audioText: 'Nuanced diplomacy often succeeds where rigid ultimatums inevitably fail.',
            correctAnswer: 'Nuanced diplomacy often succeeds where rigid ultimatums inevitably fail.',
            explanationTr: 'Akıcı vurgu C1 konuşmada belirleyicidir.',
          },
        ],
      },
      {
        id: 'c1m-l5',
        titleTr: 'Okuma: Uzmanlık ve Damıtma',
        focusSkill: 'reading',
        xpReward: 60,
        teach: {
          titleTr: '"Not in X, but in Y" Karşıtlığı',
          summaryTr:
            '"True expertise manifests not in X, but in Y" cümlesinde yazar gerçek ustalığın tanımını ikinci yarıda verir.',
          turkishTipTr:
            '"obscure" az bilinen/anlaşılması zor demektir.',
          commonMistakeTr:
            '"distill" kelimesini sadece kimya terimi sanma; fikirleri özüne indirmek anlamında çok yaygındır.',
          keyExpressionEn: 'Expertise lies in distilling complex phenomena.',
          phonetic: '/dɪˈstɪlɪŋ/',
          examples: [
            { en: 'Distill raw data into insight.', tr: 'Ham veriyi içgörüye damıtmak.' },
          ],
        },
        exercises: [
          {
            id: 'c1m-l5-e1',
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
            correctAnswer:
              'Gerçek uzmanlık, karmaşık olguları bilinçli bir aceminin uygulayabileceği ilkelere damıtabilmektir.',
            explanationTr: '"distilling ... into principles" özünü ilkelere dönüştürmek demektir.',
          },
        ],
      },
    ],
  }),

  // 11. C1 High
  makeSubtierUnit({
    id: 'unit-c1-high',
    majorLevel: 'C1',
    subLevel: 'High',
    tier: 'C1 High',
    titleTr: 'C1 High: Üst Düzey Retorik ve Sentez',
    subtitleTr: 'IELTS Band 8.0-8.5 / TOEFL 110+: Doğal akademik ustalık',
    lessons: [
      {
        id: 'c1h-l1',
        titleTr: 'Incisive & Irreconcilable',
        focusSkill: 'vocabulary',
        xpReward: 60,
        teach: {
          titleTr: 'Keskin Anlatım ve Uzlaşmazlık',
          summaryTr:
            '"incisive" (keskin ve isabetli) yazı/analiz övgüsünde; "irreconcilable" ise bağdaştırılamaz farklarda kullanılır.',
          turkishTipTr:
            '"spare prose" süssüz, yalın ama güçlü düzyazı demektir.',
          commonMistakeTr:
            '"spare" burada "yedek" değil "yalın/ekonomik" anlamındadır.',
          keyExpressionEn: 'Her prose was spare yet remarkably incisive.',
          phonetic: '/ɪnˈsaɪsɪv/',
          examples: [
            { en: 'An incisive critique of the policy.', tr: 'Politikanın keskin ve isabetli bir eleştirisi.' },
          ],
        },
        exercises: [
          {
            id: 'c1h-l1-e1',
            kind: 'multiple_choice',
            skill: 'vocabulary',
            tier: 'C1 High',
            promptTr: '"Yazarın üslubu süsten arınmış ama son derece keskin ve yerindeydi."',
            promptEn: 'Her prose was spare yet remarkably ____.',
            options: ['incisive', 'incongruous', 'indifferent', 'insatiable'],
            correctAnswer: 'incisive',
            explanationTr: '"incisive" keskin ve isabetli demektir.',
          },
        ],
      },
      {
        id: 'c1h-l2',
        titleTr: 'Under No Circumstances Inversion',
        focusSkill: 'grammar',
        xpReward: 60,
        teach: {
          titleTr: 'Yasaklayıcı Devrik Yapı',
          summaryTr:
            '"Under no circumstances" (Hiçbir koşulda) cümle başında geldiğinde yardımcı fiil (should) öznenin önüne geçer.',
          turkishTipTr:
            'Resmi politika metinlerinde ve C1 yazılarında kesin kural bildirir.',
          commonMistakeTr:
            'İkinci kısımda bir daha "not" kullanma ("no" zaten olumsuzluğu verir).',
          keyExpressionEn: 'Under no circumstances should data be shared.',
          phonetic: '/ˈʌndər noʊ ˈsɜːrkəmstænsɪz/',
          examples: [
            { en: 'Under no circumstances should you ignore safety.', tr: 'Hiçbir koşulda güvenliği göz ardı etmemelisiniz.' },
          ],
        },
        exercises: [
          {
            id: 'c1h-l2-e1',
            kind: 'word_bank',
            skill: 'grammar',
            tier: 'C1 High',
            promptTr: 'Cümleyi kur: "Hiçbir koşulda gizli veriler paylaşılmamalıdır."',
            wordBank: ['be', 'circumstances', 'Under', 'should', 'no', 'data', 'confidential', 'shared'],
            correctAnswer: 'Under no circumstances should confidential data be shared',
            explanationTr: '"Under no circumstances" devrik modal gerektirir.',
          },
        ],
      },
      {
        id: 'c1h-l3',
        titleTr: 'C1 High Dinleme: Had It Not Been For',
        focusSkill: 'listening',
        xpReward: 65,
        teach: {
          titleTr: 'Üst Düzey Devrik Koşul',
          summaryTr:
            '"Had it not been for + isim" kalıbı "...olmasaydı" anlamında C1+ konuşma ve dinlemede 1.18x doğal hızda karşınıza çıkar.',
          turkishTipTr:
            '"might well have collapsed" pekala çökebilirdi anlamında olasılığı güçlendirir.',
          commonMistakeTr:
            '"Had it not been for"dan sonra fiil değil isim öbeği (her meticulous preparation) gelir.',
          keyExpressionEn: 'Had it not been for her preparation, talks might have collapsed.',
          phonetic: '/hæd ɪt nɒt biːn fɔːr/',
          examples: [
            { en: 'Had it not been for your help, we would have failed.', tr: 'Yardımın olmasaydı başarısız olurduk.' },
          ],
        },
        exercises: [
          {
            id: 'c1h-l3-e1',
            kind: 'listening',
            skill: 'listening',
            tier: 'C1 High',
            promptTr: 'İleri düzey ifadeyi dinle ve anlamını seç.',
            audioText: 'Had it not been for her meticulous preparation, the negotiations might well have collapsed.',
            options: [
              'Onun titiz hazırlığı olmasaydı, müzakereler pekala çökebilirdi.',
              'Titiz hazırlığına rağmen müzakereler kısa sürede tıkandı.',
              'Müzakerelerin çökmesini engellemek için hazırlıklar ertelendi.',
              'O kadar titiz hazırlanmasaydı bile müzakereler başarıyla sonuçlanırdı.',
            ],
            correctAnswer: 'Onun titiz hazırlığı olmasaydı, müzakereler pekala çökebilirdi.',
            explanationTr: '"meticulous" kılı kırk yaran / titiz demektir.',
          },
        ],
      },
      {
        id: 'c1h-l4',
        titleTr: 'Telaffuz: Paradoxically & Deliberate',
        focusSkill: 'speaking',
        xpReward: 65,
        teach: {
          titleTr: 'Soyut Kavramlarda Akıcılık',
          summaryTr:
            '"Paradoxically" (/ˌpærəˈdɒksɪkli/) ve "deliberate" (sıfat olarak /dɪˈlɪbərət/) kelimelerinde son hece kısa tutulur.',
          turkishTipTr:
            '"deliberate" fiil olduğunda /-eɪt/, sıfat ("kasıtlı/bilinçli") olduğunda /-ət/ okunur.',
          commonMistakeTr:
            'Sıfat olan "deliberate reflection"ı fiil gibi "-eyt" diye uzatmak.',
          keyExpressionEn: 'Convenience can diminish deliberate reflection.',
          phonetic: '/dɪˈlɪbərət rɪˈflekʃən/',
          examples: [
            { en: 'Deliberate practice builds mastery.', tr: 'Bilinçli pratik ustalık kazandırır.' },
          ],
        },
        exercises: [
          {
            id: 'c1h-l4-e1',
            kind: 'speaking',
            skill: 'speaking',
            tier: 'C1 High',
            promptTr: 'Üst düzey vurgu ve akıcılıkla seslendir.',
            promptEn: 'Paradoxically, the pursuit of frictionless convenience can diminish our capacity for deliberate reflection.',
            audioText: 'Paradoxically, the pursuit of frictionless convenience can diminish our capacity for deliberate reflection.',
            correctAnswer: 'Paradoxically, the pursuit of frictionless convenience can diminish our capacity for deliberate reflection.',
            explanationTr: 'Sıfat/fiil okunuş ayrımı C1 High konuşma ustalığıdır.',
          },
        ],
      },
      {
        id: 'c1h-l5',
        titleTr: 'Okuma: Uzlaşı vs Bilimsel Titizlik',
        focusSkill: 'reading',
        xpReward: 65,
        teach: {
          titleTr: 'Consensus vs Rigor',
          summaryTr:
            '"mistaken for" (...sanılmak/karıştırılmak) ve "vulnerable to" (...e açık/savunmasız) felsefe ve bilim metinlerinin kilit ifadeleridir.',
          turkishTipTr:
            '"however widely endorsed" = ne kadar geniş kabul görürse görsün.',
          commonMistakeTr:
            '"anomaly" burada olumlu değil, mevcut modeli bozan aykırı bulgu demektir.',
          keyExpressionEn: 'Consensus is frequently mistaken for rigor.',
          phonetic: '/kənˈsensəs/',
          examples: [
            { en: 'An unchallenged premise remains vulnerable.', tr: 'Sorgulanmayan bir öncül kırılgan kalır.' },
          ],
        },
        exercises: [
          {
            id: 'c1h-l5-e1',
            kind: 'reading',
            skill: 'reading',
            tier: 'C1 High',
            promptTr: 'Pasajı oku ve yazarın çıkardığı ince ayrımı seç.',
            passageEn:
              'Consensus is frequently mistaken for rigor; yet an unchallenged premise, however widely endorsed, remains vulnerable to the first anomaly it cannot accommodate.',
            options: [
              'Uzlaşı çoğu zaman bilimsel titizlikle karıştırılır; oysa sorgulanmayan bir öncül, açıklayamadığı ilk aykırılıkla sarsılır.',
              'Geniş kabul gören her öncül bilimsel titizliğin kesin bir kanıtıdır.',
              'Aykırı bulgular ortaya çıktığında bilimsel uzlaşı daha da güçlenir.',
              'Uzlaşıya varmak için öncüllerin sorgulanmasından kaçınılmalıdır.',
            ],
            correctAnswer:
              'Uzlaşı çoğu zaman bilimsel titizlikle karıştırılır; oysa sorgulanmayan bir öncül, açıklayamadığı ilk aykırılıkla sarsılır.',
            explanationTr: '"accommodate" burada veriyi açıklayıp kapsamak anlamındadır.',
          },
        ],
      },
    ],
  }),
];
