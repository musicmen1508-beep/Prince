import { Lang } from './types';

export interface Translations {
  title: string;
  subtitle: string;
  tagline: string;
  playBtn: string;
  resumeBtn: string;
  restartBtn: string;
  playAgainBtn: string;
  pauseTitle: string;
  pauseSubtitle: string;
  victoryTitle: string;
  victoryText: string;
  defeatTitle: string;
  defeatCombat: string;
  defeatHazard: string;
  defeatAbyss: string;
  controlsHeader: string;
  ctrlMove: string;
  ctrlJump: string;
  ctrlAttack: string;
  ctrlWeapon: string;
  ctrlShield: string;
  ctrlRoll: string;
  ctrlPause: string;
  angelHint: string;
  swordLabel: string;
  bowLabel: string;
  shieldLabel: string;
  comboLabel: string;
  scoreLabel: string;
  coinsLabel: string;
  bestLabel: string;
  dragonsLabel: string;
  maxComboLabel: string;
  bossName: string;
  bossAwakens: string;
  bossEnraged: string;
  bossDefeated: string;
  checkpointMsg: string;
  angelRescueMsg: string;
  princessSavedMsg: string;
  hpPlusMsg: string;
  hpMaxMsg: string;
  swordBuffMsg: string;
  shieldBuffMsg: string;
  armorBuffMsg: string;
  chestCoinsMsg: string;
  needKeyMsg: string;
  gotKeyMsg: string;
  keyBronze: string;
  keySilver: string;
  keyGold: string;
  touchAuto: string;
  touchOn: string;
  touchOff: string;
  soundOn: string;
  soundOff: string;
  princessCheer: string;
  knightReady: string;
  difficultyLabel: string;
  diffEasy: string;
  diffNormal: string;
  diffHeroic: string;
  continuesLabel: string;
  respawnMsg: string;
  spikeHitMsg: string;
  districtPrefix: string;
  districts: string[];
  // Campaign & Classic PoP strings
  campaignPlayBtn: string;
  campaignContinueBtn: string;
  arcadePlayBtn: string;
  chapterMapBtn: string;
  bibleBtn: string;
  unarmedLabel: string;
  unarmedHintMsg: string;
  swordFoundMsg: string;
  platePressedMsg: string;
  gateOpenedMsg: string;
  gateClosingMsg: string;
  potionHealMsg: string;
  potionMaxHpMsg: string;
  potionPoisonMsg: string;
  mouseHelpMsg: string;
  levelClearTitle: string;
  nextLevelBtn: string;
  chapter1CompleteTitle: string;
  chapter1CompleteText: string;
  backToMapBtn: string;
  chapterPrefix: string;
  levelPrefix: string;
  timeLabel: string;
  crystalsLabel: string;
  bonusHpLabel: string;
  chapterStatusPlayable: string;
  chapterStatusPlanned: string;
  chapterTitles: string[];
  // Chapters 2-12 & Classic PoP Mechanics
  shadowRollFoundMsg: string;
  bowFoundMsg: string;
  silverShieldFoundMsg: string;
  fireBladeFoundMsg: string;
  shadowMergeMsg: string;
  sandFocusFoundMsg: string;
  dawnBladeFoundMsg: string;
  skeletonCollapsedMsg: string;
  skeletonPitKillMsg: string;
  arrowTargetHitMsg: string;
  mirrorShatterMsg: string;
  shadowReflectMsg: string;
  invisibleBridgeMsg: string;
  fatGuardHintMsg: string;
  chapterBossAwakensMsg: string;
  chapterBossDefeatedMsg: string;
  jaffarAwakensMsg: string;
  jaffarDefeatedMsg: string;
  campaignVictoryTitle: string;
  campaignVictoryText: string;
  nextChapterBtn: string;
  chapterCompleteBanner: string;
  // Classic PoP Acrobatics, Duel Parry, Hourglass & Cutscenes
  ctrlCrouch: string;
  parrySuccessMsg: string;
  fallDamageMsg: string;
  secretRoomMsg: string;
  stonePressHitMsg: string;
  dartHitMsg: string;
  counterReadyLabel: string;
  hourglassLabel: string;
  hourglassRankGold: string;
  hourglassRankSilver: string;
  hourglassRankBronze: string;
  hourglassExpired: string;
  cutsceneContinueBtn: string;
  cutscenePrincessLabel: string;
  cutsceneJaffarLabel: string;
  watchStoryBtn: string;
  swordDrawnLabel: string;
  swordSheathedLabel: string;
  ctrlSheath: string;
  ledgeClimbPrompt: string;
  enterArchPrompt: string;
  exitArchPrompt: string;
  enterArchBtn: string;
  exitArchBtn: string;
  guardBlockedMsg: string;
  shadowSheatheHintMsg: string;
  secretChamberFoundMsg: string;
  autoBlockMsg: string;
  vaseBreakMsg: string;
  ambushMsg: string;
  sackAmbushMsg: string;
  wallHoleAmbushMsg: string;
  moonBatAmbushMsg: string;
  magicChestMsg: string;
  armoryChestMsg: string;
  noMagicCardMsg: string;
  magicFireWave: string;
  magicFrostNova: string;
  magicSandSlow: string;
  magicLightning: string;
  outfitRoyal: string;
  outfitCrimson: string;
  outfitEmerald: string;
  outfitSultan: string;
  swordRoyal: string;
  swordScimitar: string;
  swordFlame: string;
  swordDawn: string;
  shieldRoyal: string;
  shieldSapphire: string;
  shieldSilver: string;
  shieldAegis: string;
  armoryTitle: string;
  armoryOutfits: string;
  armorySwords: string;
  armoryShields: string;
  armoryEquipped: string;
  armoryLocked: string;
  magicCardsLabel: string;
  chapterCutscenes: {
    princessLine: string;
    jaffarLine: string;
    narratorLine: string;
  }[];
}

export const DICT: Record<Lang, Translations> = {
  ru: {
    title: 'Рыцарь и Принцесса',
    subtitle: 'Жемчужина Персии',
    tagline: 'Проложи путь из Темницы Забвения сквозь 12 глав дворца, найди меч, разгадай ловушки и спаси Принцессу.',
    playBtn: 'ИГРАТЬ',
    resumeBtn: 'ПРОДОЛЖИТЬ',
    restartBtn: 'ЗАНОВО',
    playAgainBtn: 'ИГРАТЬ СНОВА',
    pauseTitle: 'ПАУЗА',
    pauseSubtitle: 'Волшебная ночь замерла в ожидании героя',
    victoryTitle: 'ПРИНЦЕССА СПАСЕНА',
    victoryText: 'Славный рыцарь одолел владыку драконов и освободил принцессу!',
    defeatTitle: 'ПОРАЖЕНИЕ',
    defeatCombat: 'Попытки исчерпаны в битве с врагами.',
    defeatHazard: 'Шипы или яд истощили все попытки героя.',
    defeatAbyss: 'Ни крыльев Ангела, ни попыток не осталось.',
    controlsHeader: 'Управление',
    ctrlMove: 'WASD / ← → движение',
    ctrlJump: 'W / ↑ / Пробел прыжок (x2 в воздухе)',
    ctrlAttack: 'F / J / ЛКМ атака',
    ctrlWeapon: 'Q смена оружия',
    ctrlShield: 'K / ПКМ щит',
    ctrlRoll: 'Shift перекат',
    ctrlPause: 'ESC пауза · R рестарт',
    angelHint: 'Ангел-хранитель вытащит из пропасти · при гибели возрождение у чекпоинта',
    swordLabel: 'Меч',
    bowLabel: 'Лук',
    shieldLabel: 'Щит',
    comboLabel: 'КОМБО',
    scoreLabel: 'Очки',
    coinsLabel: 'Монеты',
    bestLabel: 'Рекорд',
    dragonsLabel: 'Враги',
    maxComboLabel: 'Макс. комбо',
    bossName: 'Багровый Дракон Султана',
    bossAwakens: 'БАГРОВЫЙ ДРАКОН ПРОБУДИЛСЯ!',
    bossEnraged: 'ДРАКОН В ЯРОСТИ!',
    bossDefeated: 'ВЛАДЫКА ДРАКОНОВ ПОВЕРЖЕН!',
    checkpointMsg: 'ЧЕКПОИНТ АКТИВИРОВАН',
    angelRescueMsg: 'АНГЕЛ-ХРАНИТЕЛЬ СПАСАЕТ!',
    princessSavedMsg: 'ПРИНЦЕССА СПАСЕНА!',
    hpPlusMsg: '+1 ЖИЗНЬ',
    hpMaxMsg: 'ЖИЗНИ ПОЛНЫ',
    swordBuffMsg: 'ОГНЕННЫЙ КЛИНОК x2!',
    shieldBuffMsg: 'ЗОЛОТАЯ НЕУЯЗВИМОСТЬ!',
    armorBuffMsg: '+1 МАКС. ЖИЗНЬ',
    chestCoinsMsg: 'СОКРОВИЩЕ',
    needKeyMsg: 'НУЖЕН КЛЮЧ:',
    gotKeyMsg: 'ПОЛУЧЕН КЛЮЧ:',
    keyBronze: 'БРОНЗОВЫЙ',
    keySilver: 'СЕРЕБРЯНЫЙ',
    keyGold: 'ЗОЛОТОЙ',
    touchAuto: 'Сенсор: Авто',
    touchOn: 'Сенсор: Вкл',
    touchOff: 'Сенсор: Выкл',
    soundOn: 'Звук Вкл',
    soundOff: 'Звук Выкл',
    princessCheer: 'Спаси меня, рыцарь!',
    knightReady: 'За честь королевства!',
    difficultyLabel: 'Сложность',
    diffEasy: 'Лёгкая',
    diffNormal: 'Обычная',
    diffHeroic: 'Герой',
    continuesLabel: 'Возрождения',
    respawnMsg: 'ВОЗРОЖДЕНИЕ У ЧЕКПОИНТА!',
    spikeHitMsg: 'ОСТОРОЖНО, ШИПЫ! -1 HP',
    districtPrefix: 'Район',
    districts: [
      'Звёздные Врата',
      'Базар Фонарей',
      'Шафрановый Двор',
      'Сапфировый Акведук',
      'Нефритовый Сад',
      'Часовой Минарет',
      'Террасы Миража',
      'Аметистовая Обсерватория',
      'Гильдия Ковров',
      'Обсидиановый Мост',
      'Золотая Сокровищница',
      'Багровая Цитадель',
    ],
    campaignPlayBtn: 'НАЧАТЬ КАМПАНИЮ',
    campaignContinueBtn: 'ПРОДОЛЖИТЬ КАМПАНИЮ',
    arcadePlayBtn: 'Быстрый забег (12 районов)',
    chapterMapBtn: 'Карта 120 уровней',
    bibleBtn: 'Хроника & План (MD)',
    unarmedLabel: 'Без меча',
    unarmedHintMsg: 'ВЫ БЕЗОРУЖНЫ! ОБОЙДИТЕ СТРАЖУ СВЕРХУ И НАЙДИТЕ МЕЧ',
    swordFoundMsg: 'МЕЧ ОБРЕТЁН! ТЕПЕРЬ МОЖНО СРАЖАТЬСЯ!',
    platePressedMsg: 'ПЛИТА НАЖАТА — РЕШЁТКА ОТКРЫТА!',
    gateOpenedMsg: 'ВОРОТА ОТКРЫТЫ!',
    gateClosingMsg: 'СПЕШИТЕ — РЕШЁТКА ЗАКРЫВАЕТСЯ!',
    potionHealMsg: 'КРАСНОЕ ЗЕЛЬЕ: +1 ЖИЗНЬ',
    potionMaxHpMsg: 'ЗОЛОТОЙ СОСУД: +1 МАКС. ЖИЗНЬ НАВСЕГДА!',
    potionPoisonMsg: 'ЗЕЛЁНЫЙ ЯД! -1 ЖИЗНЬ',
    mouseHelpMsg: 'БЕЛАЯ МЫШКА НАЖАЛА ТАЙНУЮ ПЛИТУ!',
    levelClearTitle: 'УРОВЕНЬ ПРОЙДЕН',
    nextLevelBtn: 'СЛЕДУЮЩИЙ УРОВЕНЬ',
    chapter1CompleteTitle: 'ГЛАВА 1 ЗАВЕРШЕНА!',
    chapter1CompleteText: 'Рыцарь вырвался из Темницы Забвения на пути к дворцу! Продолжение — в следующих главах по плану (Промт 2).',
    backToMapBtn: 'Карта 120 уровней',
    chapterPrefix: 'Глава',
    levelPrefix: 'Уровень',
    timeLabel: 'Время',
    crystalsLabel: 'Тайники',
    bonusHpLabel: 'Бонус HP',
    chapterStatusPlayable: 'Доступна (10 ур.)',
    chapterStatusPlanned: 'В плане · Промт',
    chapterTitles: [
      'Темница Забвения',
      'Затопленные Катакомбы',
      'Склеп Неупокоенных',
      'Тайный Базар и Кузница',
      'Зал Иллюзий и Зеркал',
      'Караульные Чертоги',
      'Акведук и Механизмы',
      'Висячие Сады',
      'Зеркальный Мост Судьбы',
      'Обсерватория Часов',
      'Башня Визиря',
      'Небесная Цитадель',
    ],
    shadowRollFoundMsg: 'СВИТОК ТЕНЕВОГО ПЕРЕКАТА! ПЕРЕКАТ ПРОХОДИТ СКВОЗЬ СТРЕЛЫ И ОГОНЬ',
    bowFoundMsg: 'ЛУК ПЕРСИДСКОГО СТРЕЛКА ОБРЕТЁН! ЖМИ Q И СТРЕЛЯЙ ПО МИШЕНЯМ',
    silverShieldFoundMsg: 'СЕРЕБРЯНЫЙ ЩИТ! БЛОК (K / ПКМ) ОТРАЖАЕТ СНАРЯДЫ ОБРАТНО',
    fireBladeFoundMsg: 'ОГНЕННЫЙ КЛИНОК! ТЕПЕРЬ СКЕЛЕТЫ РАССЫПАЮТСЯ НАВСЕГДА',
    shadowMergeMsg: 'РЫЦАРЬ СЛИЛСЯ С ТЕНЬЮ! НЕВИДИМЫЙ МОСТ ПРОБУДИЛСЯ',
    sandFocusFoundMsg: 'ПЕСОЧНЫЙ ФОКУС! ПЕРЕКАТ ЗАМЕДЛЯЕТ ВРЕМЯ ВОКРУГ',
    dawnBladeFoundMsg: 'КЛИНОК РАССВЕТА! ДВОЙНАЯ МОЩЬ ПРОТИВ СТРАЖИ И ДРАКОНОВ',
    skeletonCollapsedMsg: 'СКЕЛЕТ РАССЫПАЛСЯ, НО СКОРО ВСТАНЕТ — СБРОСЬТЕ В ПРОПАСТЬ ИЛИ НА ШИПЫ!',
    skeletonPitKillMsg: 'СКЕЛЕТ УНИЧТОЖЕН НАВСЕГДА!',
    arrowTargetHitMsg: 'МИШЕНЬ ПОРАЖЕНА — РЕШЁТКА ОТКРЫТА!',
    mirrorShatterMsg: 'ЗЕРКАЛО РАСКОЛОТО — ТЁМНАЯ ТЕНЬ ВЫРВАЛАСЬ В МИР!',
    shadowReflectMsg: 'НЕ БЕЙТЕ ТЕНЬ! НА УР. 46 ПРОСКОЧИТЕ МИМО ИЛИ НА УР. 88 ПОДОЙДИТЕ С МИРОМ',
    invisibleBridgeMsg: 'НЕВИДИМЫЙ МОСТ ОЩУТИЛ ВАШ ШАГ!',
    fatGuardHintMsg: 'ЩИТ МАСТЕРА БЛОКИРУЕТ ЛОБОВЫЕ УДАРЫ — ПЕРЕКАТИТЕСЬ ЗА СПИНУ (SHIFT)!',
    chapterBossAwakensMsg: 'ХРАНИТЕЛЬ ГЛАВЫ ВСТУПИЛ В БОЙ!',
    chapterBossDefeatedMsg: 'ХРАНИТЕЛЬ ГЛАВЫ ПОВЕРЖЕН!',
    jaffarAwakensMsg: 'ВЕЛИКИЙ ВИЗИРЬ ДЖАФФАР ВЫЗЫВАЕТ ВАС НА ДУЭЛЬ!',
    jaffarDefeatedMsg: 'ЧАРЫ ДЖАФФАРА ПАЛИ! ВПЕРЁД К ПРИНЦЕССЕ!',
    campaignVictoryTitle: 'ВСЕ 120 УРОВНЕЙ ПРОЙДЕНЫ!',
    campaignVictoryText: 'Багровый Дракон Султана повержен, Песочные Часы остановлены, а Принцесса спасена!',
    nextChapterBtn: 'СЛЕДУЮЩАЯ ГЛАВА',
    chapterCompleteBanner: 'ГЛАВА ЗАВЕРШЕНА!',
    ctrlCrouch: 'S / ↓ осторожный шаг и присед',
    parrySuccessMsg: 'ИДЕАЛЬНОЕ ПАРИРОВАНИЕ! КОНТРУДАР!',
    fallDamageMsg: 'ТЯЖЁЛОЕ ПАДЕНИЕ! -1 HP',
    secretRoomMsg: 'ТАЙНАЯ КОМНАТА ОТКРЫТА!',
    stonePressHitMsg: 'КАМЕННЫЙ ПРЕСС! -1 HP',
    dartHitMsg: 'ОТРАВЛЕННЫЙ ДРОТИК! -1 HP',
    counterReadyLabel: 'Контрудар',
    hourglassLabel: 'Песок Судьбы',
    hourglassRankGold: 'Золотой Песок',
    hourglassRankSilver: 'Серебряный Песок',
    hourglassRankBronze: 'Тлеющий Песок',
    hourglassExpired: 'Песок иссякает!',
    cutsceneContinueBtn: 'В путь (Пробел)',
    cutscenePrincessLabel: 'Принцесса · Покои Башни',
    cutsceneJaffarLabel: 'Великий Визирь Джаффар',
    watchStoryBtn: 'Сцена главы',
    swordDrawnLabel: 'Меч: В руке (E)',
    swordSheathedLabel: 'Меч: В ножнах (E)',
    ctrlSheath: 'E убрать/вынуть меч · W/↑ вход в арку',
    ledgeClimbPrompt: '↑ Подтянуться · ↓ Отпустить',
    enterArchPrompt: 'W / ↑ Войти в тайник',
    exitArchPrompt: 'W / ↑ Выйти в зал',
    enterArchBtn: 'Войти',
    exitArchBtn: 'Выйти',
    guardBlockedMsg: 'СТРАЖ ОТБИЛ УДАР! ПАРИРУЙТЕ (K) ИЛИ БЕЙТЕ В ПАУЗЕ / СО СПИНЫ',
    shadowSheatheHintMsg: 'ВЛОЖИТЕ МЕЧ В НОЖНЫ (E), ЧТОБЫ ПОДОЙТИ К ТЕНИ С МИРОМ!',
    secretChamberFoundMsg: 'ВЫ ВОШЛИ В ТАЙНУЮ КОМНАТУ!',
    autoBlockMsg: 'ЩИТ ОТБИЛ УДАР!',
    vaseBreakMsg: 'В АМФОРЕ НАЙДЕНА ДОБЫЧА!',
    ambushMsg: 'ОСТОРОЖНО — ЗАСАДА В ТАЙНИКЕ!',
    sackAmbushMsg: 'ИЗ СТАРЫХ МЕШКОВ КТО-ТО ВЫПОЛЗАЕТ!',
    wallHoleAmbushMsg: 'ИЗ ПРОЛОМА В СТЕНЕ ВЫРВАЛАСЬ ЗАСАДА!',
    moonBatAmbushMsg: 'ИЗ ОКНА ПОД ЛУНОЙ ВЛЕТЕЛА ЛЕТУЧАЯ МЫШЬ!',
    magicChestMsg: 'МАГИЧЕСКАЯ КАРТА:',
    armoryChestMsg: 'НАЙДЕНО СНАРЯЖЕНИЕ:',
    noMagicCardMsg: 'НЕТ ЗАРЯДОВ ЭТОЙ МАГИЧЕСКОЙ КАРТЫ!',
    magicFireWave: 'Огненная волна',
    magicFrostNova: 'Ледяной взрыв',
    magicSandSlow: 'Пески времени',
    magicLightning: 'Небесная молния',
    outfitRoyal: 'Латы Стража',
    outfitCrimson: 'Багряный Рыцарь',
    outfitEmerald: 'Изумрудный Ассасин',
    outfitSultan: 'Паладин Султана',
    swordRoyal: 'Сталь Дворца',
    swordScimitar: 'Персидский Ятаган',
    swordFlame: 'Огненный Клинок',
    swordDawn: 'Клинок Рассвета',
    shieldRoyal: 'Дубовый Щит',
    shieldSapphire: 'Сапфировый Щит',
    shieldSilver: 'Зеркальный Щит',
    shieldAegis: 'Эгида Султана',
    armoryTitle: 'Арсенал рыцаря',
    armoryOutfits: 'Костюмы',
    armorySwords: 'Мечи',
    armoryShields: 'Щиты',
    armoryEquipped: 'Надето',
    armoryLocked: 'Сундук в тайнике',
    magicCardsLabel: 'Магия (1-4)',
    chapterCutscenes: [
      {
        princessLine: 'Мой рыцарь, Джаффар перевернул Песочные Часы… Поспеши выбраться из темницы!',
        jaffarLine: 'Без меча и надежды ты сгинешь в первом же колодце, тюремный узник.',
        narratorLine: 'Глава 1: Темница Забвения. Найдите клинок и выберитесь на свободу.',
      },
      {
        princessLine: 'Я слышу шум подземных вод… Не дай ловушкам замедлить твой шаг.',
        jaffarLine: 'Древние шлюзы зальют тебя раньше, чем осыплется верхняя горсть песка.',
        narratorLine: 'Глава 2: Затопленные Катакомбы. Откройте свиток переката и пригибайтесь под дротиками.',
      },
      {
        princessLine: 'Даже кости павших поднялись по его воле… Будь осторожен у обрывов!',
        jaffarLine: 'Мёртвая стража не знает пощады — клинок лишь на миг развеет их.',
        narratorLine: 'Глава 3: Склеп Неупокоенных. Сбрасывайте скелетов в пропасти и на шипы.',
      },
      {
        princessLine: 'Огонь фонарей виден сквозь решётку башни — ты всё ближе к ночному городу!',
        jaffarLine: 'Моя кузница и балконы лучников встретят тебя градом калёных стрел.',
        narratorLine: 'Глава 4: Тайный Базар и Кузница. Добудьте лук и поражайте дальние мишени.',
      },
      {
        princessLine: 'Берегись зеркал в западном крыле — магия Джаффара отражает саму душу!',
        jaffarLine: 'Посмотрим, как ты одолеешь врага, который знает каждый твой удар.',
        narratorLine: 'Глава 5: Зал Иллюзий и Зеркал. Не бейте собственную Тень — перехитрите её.',
      },
      {
        princessLine: 'Золотая гвардия закрыла все заставы. Парируй их выпады, как учили рыцарей!',
        jaffarLine: 'Ни один клинок не прошибёт щит моего Толстого Мастера в лобовой атаке.',
        narratorLine: 'Глава 6: Караульные Чертоги. Серебряный щит и перекат за спину решат исход дуэли.',
      },
      {
        princessLine: 'Лязг стальных челюстей доносится даже до моей башни… Прошу, береги себя!',
        jaffarLine: 'Механические лезвия акведука разрубят любого, кто оступится на долю секунды.',
        narratorLine: 'Глава 7: Акведук и Механизмы. Огненный Клинок рассеет неупокоенных навсегда.',
      },
      {
        princessLine: 'В лунных садах падает каменный дождь — даже Белая Мышка ищет укрытия.',
        jaffarLine: 'Мои каменные прессы в оранжерее сотрут смельчака в пыль.',
        narratorLine: 'Глава 8: Висячие Сады. Следите за дрожанием каменных плит над головой.',
      },
      {
        princessLine: 'Твоя Тень не враг тебе… Вложи меч в ножны, и сердце укажет невидимый мост!',
        jaffarLine: 'Бездна без берега отделила тебя от Цитадели — шаг в пустоту станет последним.',
        narratorLine: 'Глава 9: Зеркальный Мост Судьбы. Объединитесь с Тенью на Уровне 88.',
      },
      {
        princessLine: 'Песок почти на дне! В башне часов время течёт иначе…',
        jaffarLine: 'Даже звёзды и шестерни времени служат моему договору с Драконом.',
        narratorLine: 'Глава 10: Обсерватория Часов. Овладейте Песочным Фокусом замедления.',
      },
      {
        princessLine: 'Я вижу пламя твоих факелов на лестнице Башни Визиря! Осталось совсем немного!',
        jaffarLine: 'Сюда не доходил ни один смертный. Моя стража и тайные дротики встретят тебя.',
        narratorLine: 'Глава 11: Башня Визиря. Решающее восхождение к вершине дворца.',
      },
      {
        princessLine: 'Рыцарь, ты на пороге неба! Сокруши Джаффара и Багрового Дракона!',
        jaffarLine: 'Довольно игр! Моя магия и Владыка Неба покончат с тобой раз и навсегда!',
        narratorLine: 'Глава 12: Небесная Цитадель. Клинок Рассвета, дуэль с Визирем и освобождение Принцессы.',
      },
    ],
  },
  en: {
    title: 'Knight & Princess',
    subtitle: 'Jewel of Persia',
    tagline: 'Escape the Dungeon of Oblivion unarmed, reclaim your sword, outsmart palace traps across 12 chapters, and save the Princess.',
    playBtn: 'PLAY',
    resumeBtn: 'RESUME',
    restartBtn: 'RESTART',
    playAgainBtn: 'PLAY AGAIN',
    pauseTitle: 'PAUSED',
    pauseSubtitle: 'The Persian night awaits your next move',
    victoryTitle: 'PRINCESS RESCUED',
    victoryText: 'The royal knight defeated the dragon lord and freed the princess!',
    defeatTitle: 'DEFEAT',
    defeatCombat: 'Out of continues in battle.',
    defeatHazard: 'Spikes or poison drained your final continue.',
    defeatAbyss: 'No Guardian Angel rescues or continues left.',
    controlsHeader: 'Controls',
    ctrlMove: 'WASD / ← → Move',
    ctrlJump: 'W / ↑ / Space Jump (x2 mid-air)',
    ctrlAttack: 'F / J / LMB Attack',
    ctrlWeapon: 'Q Switch Weapon',
    ctrlShield: 'K / RMB Shield',
    ctrlRoll: 'Shift Dodge Roll',
    ctrlPause: 'ESC Pause · R Restart',
    angelHint: 'Guardian Angel lifts you from pits · Respawn at checkpoints on 0 HP',
    swordLabel: 'Sword',
    bowLabel: 'Bow',
    shieldLabel: 'Shield',
    comboLabel: 'COMBO',
    scoreLabel: 'Score',
    coinsLabel: 'Coins',
    bestLabel: 'Best',
    dragonsLabel: 'Foes',
    maxComboLabel: 'Best Combo',
    bossName: 'Crimson Sultan Dragon',
    bossAwakens: 'THE CRIMSON DRAGON AWAKENS!',
    bossEnraged: 'DRAGON ENRAGED!',
    bossDefeated: 'DRAGON LORD VANQUISHED!',
    checkpointMsg: 'CHECKPOINT REACHED',
    angelRescueMsg: 'GUARDIAN ANGEL RESCUES YOU!',
    princessSavedMsg: 'PRINCESS RESCUED!',
    hpPlusMsg: '+1 HEALTH',
    hpMaxMsg: 'HEALTH FULL',
    swordBuffMsg: 'BLAZING BLADE x2!',
    shieldBuffMsg: 'GOLDEN INVINCIBILITY!',
    armorBuffMsg: '+1 MAX HEALTH',
    chestCoinsMsg: 'TREASURE',
    needKeyMsg: 'KEY REQUIRED:',
    gotKeyMsg: 'KEY FOUND:',
    keyBronze: 'BRONZE',
    keySilver: 'SILVER',
    keyGold: 'GOLD',
    touchAuto: 'Touch: Auto',
    touchOn: 'Touch: On',
    touchOff: 'Touch: Off',
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
    princessCheer: 'Save me, brave knight!',
    knightReady: 'For the realm!',
    difficultyLabel: 'Difficulty',
    diffEasy: 'Easy',
    diffNormal: 'Normal',
    diffHeroic: 'Heroic',
    continuesLabel: 'Continues',
    respawnMsg: 'RESPAWNED AT CHECKPOINT!',
    spikeHitMsg: 'SPIKE TRAP! -1 HP',
    districtPrefix: 'District',
    districts: [
      'Starlit Gatehouse',
      'Lantern Bazaar',
      'Saffron Courtyard',
      'Sapphire Aqueduct',
      'Jade Conservatory',
      'Clockwork Minaret',
      'Mirage Terraces',
      'Amethyst Observatory',
      'Carpet Guildhall',
      'Obsidian Bridge',
      'Golden Treasury',
      'Crimson Citadel',
    ],
    campaignPlayBtn: 'START CAMPAIGN',
    campaignContinueBtn: 'CONTINUE CAMPAIGN',
    arcadePlayBtn: 'Quick Arcade (12 Districts)',
    chapterMapBtn: '120-Level Map',
    bibleBtn: 'Chronicle & Plan (MD)',
    unarmedLabel: 'Unarmed',
    unarmedHintMsg: 'UNARMED! BYPASS GUARDS ABOVE & FIND YOUR SWORD',
    swordFoundMsg: 'SWORD RECLAIMED! YOU CAN FIGHT NOW!',
    platePressedMsg: 'PLATE PRESSED — IRON GATE OPENED!',
    gateOpenedMsg: 'EXIT GATE OPENED!',
    gateClosingMsg: 'HURRY — GATE IS CLOSING!',
    potionHealMsg: 'RED POTION: +1 HEALTH',
    potionMaxHpMsg: 'GOLDEN VESSEL: +1 MAX HP PERMANENT!',
    potionPoisonMsg: 'GREEN POISON! -1 HEALTH',
    mouseHelpMsg: 'THE WHITE MOUSE PRESSED THE HIDDEN PLATE!',
    levelClearTitle: 'LEVEL CLEARED',
    nextLevelBtn: 'NEXT LEVEL',
    chapter1CompleteTitle: 'CHAPTER 1 COMPLETE!',
    chapter1CompleteText: 'You escaped the Dungeon of Oblivion! Continue building Chapters 2–12 using the roadmap prompts in the Chronicle.',
    backToMapBtn: '120-Level Map',
    chapterPrefix: 'Chapter',
    levelPrefix: 'Level',
    timeLabel: 'Time',
    crystalsLabel: 'Secrets',
    bonusHpLabel: 'Bonus HP',
    chapterStatusPlayable: 'Playable (10 lvls)',
    chapterStatusPlanned: 'Planned · Prompt',
    chapterTitles: [
      'Dungeon of Oblivion',
      'Flooded Catacombs',
      'Crypt of the Restless',
      'Secret Bazaar & Forge',
      'Hall of Illusions',
      'Guard Quarters',
      'Clockwork Aqueduct',
      'Hanging Gardens',
      'Mirror Bridge of Fate',
      'Hourglass Observatory',
      'Tower of the Vizier',
      'Sky Citadel',
    ],
    shadowRollFoundMsg: 'SHADOW ROLL SCROLL! ROLL THROUGH ARROWS & FIRE',
    bowFoundMsg: 'PERSIAN BOW UNLOCKED! PRESS Q TO SHOOT WALL TARGETS',
    silverShieldFoundMsg: 'SILVER SHIELD! BLOCK (K / RMB) REFLECTS PROJECTILES BACK',
    fireBladeFoundMsg: 'CONSECRATED FIRE BLADE! SKELETONS SHATTER PERMANENTLY',
    shadowMergeMsg: 'MERGED WITH YOUR SHADOW TWIN! INVISIBLE BRIDGE AWAKENED',
    sandFocusFoundMsg: 'HOURGLASS SAND FOCUS! DODGE ROLL BRIEFLY SLOWS TIME',
    dawnBladeFoundMsg: 'BLADE OF DAWN! BONUS STRIKE POWER AGAINST DRAGONS',
    skeletonCollapsedMsg: 'SKELETON COLLAPSED — KNOCK IT INTO A PIT OR SPIKES!',
    skeletonPitKillMsg: 'SKELETON DESTROYED FOR GOOD!',
    arrowTargetHitMsg: 'WALL TARGET HIT — GATE OPENED!',
    mirrorShatterMsg: 'MAGIC MIRROR SHATTERED — DARK SHADOW TWIN ESCAPED!',
    shadowReflectMsg: 'DO NOT STRIKE YOUR SHADOW — SLIP PAST OR MERGE PEACEFULLY!',
    invisibleBridgeMsg: 'THE INVISIBLE STARLIGHT BRIDGE CARRIES YOUR STEP!',
    fatGuardHintMsg: 'HE BLOCKS FRONTAL BLOWS — ROLL BEHIND HIM (SHIFT) TO STRIKE!',
    chapterBossAwakensMsg: 'CHAPTER GUARDIAN AWAKENS!',
    chapterBossDefeatedMsg: 'CHAPTER GUARDIAN DEFEATED!',
    jaffarAwakensMsg: 'GRAND VIZIER JAFFAR CHALLENGES YOU TO A DUEL!',
    jaffarDefeatedMsg: 'JAFFAR VANQUISHED! ONWARD TO THE DRAGON CITADEL!',
    campaignVictoryTitle: 'ALL 120 LEVELS CONQUERED!',
    campaignVictoryText: 'The Crimson Sultan Dragon has fallen, the Hourglass is halted, and the Princess is free!',
    nextChapterBtn: 'NEXT CHAPTER',
    chapterCompleteBanner: 'CHAPTER COMPLETE!',
    ctrlCrouch: 'S / ↓ Careful step & crouch',
    parrySuccessMsg: 'PERFECT PARRY! COUNTER-STRIKE!',
    fallDamageMsg: 'HARD LANDING! -1 HP',
    secretRoomMsg: 'SECRET CHAMBER REVEALED!',
    stonePressHitMsg: 'STONE PRESS! -1 HP',
    dartHitMsg: 'POISON DART! -1 HP',
    counterReadyLabel: 'Counter',
    hourglassLabel: 'Hourglass of Fate',
    hourglassRankGold: 'Gold Sand',
    hourglassRankSilver: 'Silver Sand',
    hourglassRankBronze: 'Fading Sand',
    hourglassExpired: 'Sands Running Low!',
    cutsceneContinueBtn: 'Onward (Space)',
    cutscenePrincessLabel: 'Princess · Tower Chambers',
    cutsceneJaffarLabel: 'Grand Vizier Jaffar',
    watchStoryBtn: 'Chapter Story',
    swordDrawnLabel: 'Sword: Drawn (E)',
    swordSheathedLabel: 'Sword: Sheathed (E)',
    ctrlSheath: 'E Sheathe/Draw · W/↑ Enter Arch',
    ledgeClimbPrompt: '↑ Climb Up · ↓ Drop',
    enterArchPrompt: 'W / ↑ Enter Secret Room',
    exitArchPrompt: 'W / ↑ Exit to Hall',
    enterArchBtn: 'Enter',
    exitArchBtn: 'Exit',
    guardBlockedMsg: 'GUARD PARRIED! BLOCK & COUNTER (K) OR STRIKE OPENINGS / BEHIND',
    shadowSheatheHintMsg: 'SHEATHE YOUR SWORD (E) TO MERGE IN PEACE!',
    secretChamberFoundMsg: 'ENTERED SECRET CHAMBER!',
    autoBlockMsg: 'SHIELD BLOCKED THE BLOW!',
    vaseBreakMsg: 'AMPHORA TREASURE FOUND!',
    ambushMsg: 'BEWARE — AMBUSH!',
    sackAmbushMsg: 'SOMETHING CRAWLED OUT OF THE OLD SACKS!',
    wallHoleAmbushMsg: 'CREATURE SLITHERED FROM THE CRUMBLED WALL!',
    moonBatAmbushMsg: 'A CAVE BAT SWOOPED IN THROUGH THE MOONLIT WINDOW!',
    magicChestMsg: 'MAGIC CARD ACQUIRED:',
    armoryChestMsg: 'ARMORY GEAR UNLOCKED:',
    noMagicCardMsg: 'NO CHARGES LEFT FOR THIS MAGIC CARD!',
    magicFireWave: 'Fire Wave',
    magicFrostNova: 'Frost Nova',
    magicSandSlow: 'Time Sands',
    magicLightning: 'Sky Lightning',
    outfitRoyal: 'Royal Steel',
    outfitCrimson: 'Crimson Slayer',
    outfitEmerald: 'Emerald Nomad',
    outfitSultan: 'Sultan Paladin',
    swordRoyal: 'Palace Steel',
    swordScimitar: 'Persian Scimitar',
    swordFlame: 'Ember Blade',
    swordDawn: 'Blade of Dawn',
    shieldRoyal: 'Oak Heater',
    shieldSapphire: 'Sapphire Kite',
    shieldSilver: 'Mirror Shield',
    shieldAegis: 'Sultan Aegis',
    armoryTitle: 'Knight Armory',
    armoryOutfits: 'Costumes',
    armorySwords: 'Swords',
    armoryShields: 'Shields',
    armoryEquipped: 'Equipped',
    armoryLocked: 'Hidden Chest',
    magicCardsLabel: 'Magic (1-4)',
    chapterCutscenes: [
      {
        princessLine: 'My knight, Jaffar has turned the Hourglass… Escape the dungeon before the sands run out!',
        jaffarLine: 'Without a blade or hope, you will perish in the very first pit, prisoner.',
        narratorLine: 'Chapter 1: Dungeon of Oblivion. Reclaim your sword and climb to freedom.',
      },
      {
        princessLine: 'I hear rushing subterranean waters… Do not let the hidden darts slow your stride.',
        jaffarLine: 'The ancient sluices will drown your courage before the top grain falls.',
        narratorLine: 'Chapter 2: Flooded Catacombs. Unlock the Shadow Roll and duck beneath wall darts.',
      },
      {
        princessLine: 'Even fallen bones march at his command… Watch every chasm edge!',
        jaffarLine: 'The restless dead feel no steel — a sword alone only delays them.',
        narratorLine: 'Chapter 3: Crypt of the Restless. Knock skeletons into pits or onto spikes.',
      },
      {
        princessLine: 'Lantern glow shines past the tower bars — you have reached the night bazaar!',
        jaffarLine: 'My forge and balcony archers will greet you with molten fury.',
        narratorLine: 'Chapter 4: Secret Bazaar & Forge. Claim the Bow and strike distant switches.',
      },
      {
        princessLine: 'Beware the mirrors in the west wing — Jaffar’s sorcery splits your own shadow!',
        jaffarLine: 'Let us see how you fare against a foe who mirrors every swing.',
        narratorLine: 'Chapter 5: Hall of Illusions. Do not strike your Shadow Twin — outsmart it.',
      },
      {
        princessLine: 'The royal guard seals every hall. Parry their lunges just as the masters taught!',
        jaffarLine: 'No frontal blow can pierce my Fat Master Guard’s shield.',
        narratorLine: 'Chapter 6: Guard Quarters. Time your shield parry and roll behind heavy foes.',
      },
      {
        princessLine: 'The clang of steel guillotines reaches my tower… Please watch your footing!',
        jaffarLine: 'The aqueduct jaws slice anyone who hesitates for a single heartbeat.',
        narratorLine: 'Chapter 7: Clockwork Aqueduct. Consecrate your blade to shatter skeletons forever.',
      },
      {
        princessLine: 'Crushing stones fall through the moonlit gardens — even the White Mouse seeks cover.',
        jaffarLine: 'My stone presses in the conservatory will grind intruders to dust.',
        narratorLine: 'Chapter 8: Hanging Gardens. Watch for trembling masonry before each stone slam.',
      },
      {
        princessLine: 'Your Shadow is part of you… Sheathe your sword in peace to reveal the unseen bridge!',
        jaffarLine: 'A shoreless abyss bars the Citadel — one blind step will end your quest.',
        narratorLine: 'Chapter 9: Mirror Bridge of Fate. Merge with your Shadow Twin at Level 88.',
      },
      {
        princessLine: 'The sand grows thin! Inside the observatory, time itself bends to the stars.',
        jaffarLine: 'Even astrolabes and gears serve my pact with the Crimson Dragon.',
        narratorLine: 'Chapter 10: Hourglass Observatory. Master the Sand Focus slow-motion roll.',
      },
      {
        princessLine: 'I see your torchlight rising up the Vizier’s Tower! Almost there!',
        jaffarLine: 'No mortal has climbed this far. My elite watch and darts await you.',
        narratorLine: 'Chapter 11: Tower of the Vizier. Ascend through every classic trap combined.',
      },
      {
        princessLine: 'You stand at the sky gate! Strike down Jaffar and the Crimson Sultan Dragon!',
        jaffarLine: 'Enough! My sorcery and the Dragon Lord shall end your tale forever!',
        narratorLine: 'Chapter 12: Sky Citadel. Wield the Blade of Dawn and free the Princess.',
      },
    ],
  },
};

