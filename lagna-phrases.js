'use strict';
/* ලග්න පලාපල — පෙළ සහ පලාපල දත්ත ගොනුව (SL Hub)
   lagna.js සහ app.js ට පෙර load විය යුතුය (index.html හි පෙළ පිළිවෙළ වෙනස් නොකරන්න).
   අනාගතයේදී අලුත් පලාපල වාක්‍ය එකතු කිරීමට LG_EXTRA (si / en) තුළ අදාළ භාවයට (1-12) වාක්‍ය එක් කරන්න. */

const LG_EXTRA = {
  si: {
    1: [
      'ඔබේ රාශියේ සිටින චන්ද්‍රයා නිසා ආත්ම විශ්වාසය ඉහළ යයි. ආහාර සහ විවේකය සතුටක් ගෙන දේ. හැඟීම්වලට යටවී තීරණ නොගන්න.',
      'ශරීරයට සැහැල්ලුවක් දැනෙන දවසක්. තමන්ගේම කටයුතු සඳහා කාලය වෙන් කරන්න. අනුන්ගේ කතාවලින් ඉක්මනින් රිදෙන්නට පුළුවන් නිසා ඉවසීමෙන් සිටින්න.'
    ],
    2: [
      'අනපේක්ෂිත වියදමක් පැමිණිය හැක. මුදල් සම්බන්ධ වැදගත් තීරණ අද නොගෙන හෙට දක්වා තබන්න. නිවැසියන් සමඟ කතා කිරීමේදී මෘදු වන්න.',
      'අත මුදල් හුවමාරුව පරෙස්සමෙන් කරන්න. නොසැලකිලිමත් වචන නිසා ඥාතීන් සමඟ අමනාපයක් ඇති විය හැක. නිහඬව කළ හැකි වැඩ අවසන් කරන්න.'
    ],
    3: [
      'ධෛර්යය සහ උනන්දුව වැඩි දවසක්. අතපසු වූ වැඩ අවසන් කර ගැනීමට, ලිපි ලේඛන සහ සන්නිවේදන කටයුතු සඳහා සුදුසුයි.',
      'මිතුරන් හෝ සහෝදරයන් හරහා ප්‍රයෝජනවත් අවස්ථාවක් ලැබිය හැක. අලුතෙන් දෙයක් ඉගෙන ගැනීමට හෝ කෙටි ගමනකට යෑමට හොඳ දවසක්.'
    ],
    4: [
      'සිත අවුල් සහගත විය හැක. ගෘහ කටයුතු සහ මව පිළිබඳ කරුණු ගැන සැලකිලිමත් වන්න. වාහන ධාවනයේදී පරෙස්සම් වන්න.',
      'ගෙදර දොරේ හෝ දේපළ සම්බන්ධයෙන් සුළු අවුලක් ඇති විය හැක. විවේකයට සහ සන්සුන් සංගීතයට කාලය යොමු කරන්න. ඉක්මන් ගනුදෙනු නොකරන්න.'
    ],
    5: [
      'සිතේ කලබලයක් හෝ නොසන්සුන්කමක් දැනෙන්නට පුළුවන්. දරුවන්ගේ අධ්‍යාපන කටයුතු ගැන විමසිලිමත් වන්න. අවදානම් ගනුදෙනු හෝ සූදු වැනි දේ මඟ හරින්න.',
      'බලාපොරොත්තු වූ ලෙස දේවල් නොගැළපෙන්නට පුළුවන්. අධෛර්යමත් නොවී සැලසුම් නැවත පරීක්ෂා කර බලන්න. ආහාර පාලනය කරගන්න.'
    ],
    6: [
      'තරඟකාරී පරිසරයක දක්ෂතා පෙන්වීමට හැකි දවසක්. පැරණි ණය හෝ රෝග තත්ත්ව පිළිබඳ සැහැල්ලුවක් ලැබේ. ව්‍යායාම ආරම්භයට සුදුසුයි.',
      'ඔබට විරුද්ධ අයගේ බලපෑම අඩු වේ. නිලධාරී හෝ නීතිමය කටයුතු තිබේ නම් ඉදිරියට ගෙන යාමට හොඳයි. සෞඛ්‍ය පරීක්ෂණයක් කර ගැනීමට සුදුසුයි.'
    ],
    7: [
      'ජීවන සහකරු හෝ සහකාරිය සමඟ සුහදත්වය වැඩි වේ. හවුල් ව්‍යාපාර සහ නව ගනුදෙනුකරුවන් සමඟ සාකච්ඡා සාර්ථක වේ.',
      'උත්සවයක දී හෝ සමාජ හමුවක දී ප්‍රයෝජනවත් පුද්ගලයෙකු හමුවිය හැක. විවාහ යෝජනා සහ ආදර සබඳතා සඳහා යහපත් දවසක්.'
    ],
    8: [
      'චන්ද්‍රාෂ්ටම දිනයකි. අධික වෙහෙසක් හෝ අනපේක්ෂිත බාධාවක් තිබිය හැක. වැදගත් අත්සන් කිරීම්, ගමන් බිමන් සහ නව ආරම්භයන් මේ දවසට නොයොදන්න. ආහාර පාලනයෙන් සහ සන්සුන්ව සිටින්න.',
      'චන්ද්‍රාෂ්ටම දිනයකි. කතාබහේදී ඉවසීමෙන් සිටින්න, වාද විවාද මඟ හරින්න. සාමාන්‍ය දෛනික කටයුතු පමණක් කර, විශාල තීරණ හෙට දවසට ඉඩ දෙන්න.'
    ],
    9: [
      'දුර ගමන් හෝ උසස් අධ්‍යාපන කටයුතුවලදී ප්‍රමාදයන් ඇති විය හැක. ගුරුවරුන් හෝ වැඩිහිටියන්ගේ උපදෙස් පිළිගන්න. පින්කම්වලට යොමු වන්න.',
      'බලාපොරොත්තු වූ සහයෝගය නොලැබී යා හැක. ඉවසීමෙන් සහ අධිෂ්ඨානයෙන් ඉදිරියට යන්න. නීතිමය කටයුතු පරෙස්සමෙන් කරන්න.'
    ],
    10: [
      'රැකියාවේ ඉහළ ප්‍රතිඵල ලැබෙන දවසක්. දිගුකාලයක් අපේක්ෂා කළ ඉලක්කයක් ළං වේ. ව්‍යාපාරිකයන්ට නව ගනුදෙනු සඳහා සුදුසුයි.',
      'ඔබේ දක්ෂතාවට පිළිගැනීමක් ලැබේ. වගකීම් වැඩි වුවත් එය හොඳින් ඉටු කර ගැනීමට හැකි වේ. වැදගත් රැස්වීම් අද තබාගන්න.'
    ],
    11: [
      'ආදායම් මාර්ග වැඩි වීමට හෝ බලාපොරොත්තු වූ මුදලක් ලැබීමට ඉඩ ඇත. ඥාති මිතුරන්ගෙන් සහයෝගය ලැබේ. සුබ ආරම්භයන් සඳහා හොඳයි.',
      'වාසනාවන්ත දවසක්. මිතුරු හමුවීමකින් හෝ වැඩ බිමෙන් සතුටුදායක පුවතක් ලැබේ. ඉගෙනීම සහ ආයෝජන සැලසුම් සඳහා ද සුදුසුයි.'
    ],
    12: [
      'නොසිතූ වියදම් නිසා අත මුදල් අඩු විය හැක. විවේකය අඩු වීමෙන් වෙහෙසක් දැනේ. දහම් කටයුතු සහ ඥාති උපකාරවලට යොමු වන්න.',
      'අනවශ්‍ය ගමන් බිමන් සහ වියදම් මඟ හරින්න. නින්ද අඩු වීම නිසා මානසික අසහනයක් ඇති විය හැක. සන්සුන් පරිසරයක කාලය ගත කරන්න.'
    ]
  },
  en: {
    1: [
      'With the Moon in your own sign, confidence is up. Food and rest bring comfort. Do not let moods drive your decisions.',
      'You feel light in the body. Set aside time for your own tasks, and stay patient because small remarks may sting.'
    ],
    2: [
      'An unexpected expense may turn up. Leave big money decisions until tomorrow and keep your tone gentle at home.',
      'Handle cash carefully. Careless words could upset relatives, so finish the quiet tasks you can do alone.'
    ],
    3: [
      'Courage and energy run high. Good for clearing pending tasks, paperwork and communication.',
      'A useful opening may come through friends or siblings. A good day to learn something new or take a short trip.'
    ],
    4: [
      'Your mind may feel unsettled. Look after household matters and take care when driving.',
      'A small hassle at home or over property is possible. Make time for rest and calm music, and avoid rushed deals.'
    ],
    5: [
      'Some restlessness is possible. Keep an eye on children’s studies and avoid risky deals or gambling.',
      'Things may not go as hoped. Do not lose heart; re-check your plans and watch what you eat.'
    ],
    6: [
      'A day to show your skill in a competitive setting. Old debts or health worries ease. Good for starting exercise.',
      'The influence of those against you fades. Good for official or legal matters and for a health check-up.'
    ],
    7: [
      'Closeness with your partner grows. Talks with business partners and new clients go well.',
      'You may meet a useful person at a gathering. A good day for proposals and romantic ties.'
    ],
    8: [
      'A Chandrashtama day. Expect fatigue or an unexpected snag. Avoid signing important papers, travelling or starting something new; eat light and stay calm.',
      'A Chandrashtama day. Be patient in conversation and avoid arguments. Do routine work only and leave big decisions for tomorrow.'
    ],
    9: [
      'Delays in long trips or higher studies are possible. Listen to teachers and elders, and turn to religious activity.',
      'Expected support may not arrive. Carry on with patience and determination, and handle legal matters carefully.'
    ],
    10: [
      'A strong day at work. A long-awaited target comes closer, and business owners may find good new deals.',
      'Your skills get recognised. Responsibilities rise but you can handle them. Hold important meetings today.'
    ],
    11: [
      'Income may rise or an expected payment may arrive. Relatives and friends help. Good for fresh starts.',
      'A lucky day. Pleasant news may arrive from a friend or the workplace. Good for study and investment planning.'
    ],
    12: [
      'Unplanned expenses may leave cash short, and less rest brings tiredness. Turn to religious activity and helping relatives.',
      'Avoid unnecessary trips and spending. Poor sleep may cause unease, so spend time somewhere calm.'
    ]
  }
};

const LAGNA_TXT = {
  si: {
    nLagna: 'ලග්න පලාපල',
    lgH: 'ලග්න පලාපල',
    lgSub: 'චන්ද්‍ර ගෝචරය අනුව රාශි 12 හි පලාපල. රාහු කාලය, නැකත සහ තිථියත් සමඟ.',
    lgToday: 'අද', lgSelectedDay: 'තෝරාගත් දිනය', lgBackToday: 'අද දිනට', lgColombo: 'කොළඹ අනුව',
    lgMoon: 'චන්ද්‍ර රාශිය', lgNak: 'නැකත', lgTithi: 'තිථිය',
    lgNakMoves: '{0} සිට {1} නැකතට',
    lgRahu: 'රාහු කාලය', lgGul: 'ගුලික කාලය', lgYama: 'යම ගණ්ඩ කාලය', lgAvoid: 'වැදගත් වැඩ ආරම්භ කිරීම මඟ හරින්න',
    lgSunrise: 'හිරු උදාව', lgSunset: 'හිරු බැසීම',
    lgMoves: '{0} සිට {1} රාශියේ', lgPada: 'පාදය {0}',
    lgPura: 'පුර පක්ෂය', lgAva: 'අව පක්ෂය', lgFullT: 'පුර පසළොස්වක', lgNewT: 'අමාවක',
    lgNextFull: 'ඊළඟ පසළොස්වක', lgNextNew: 'ඊළඟ අමාවක', lgApprox: 'ආසන්න',
    lgPick: 'ඔබේ ලග්නය / රාශිය තෝරන්න',
    lgSignAria: 'රාශි 12',
    lgReadH: 'පලාපල', lgMoonHouse: 'චන්ද්‍රයා ඔබේ {0} වැනි රාශියේ',
    lgAll: 'සමස්ත', lgWork: 'ධනය · රැකියාව', lgLove: 'ආදරය · පවුල', lgHealth: 'සෞඛ්‍යය',
    lgLord: 'අධිපති ග්‍රහයා', lgElem: 'මූලද්‍රව්‍යය', lgCol: 'ශුභ වර්ණය', lgNum: 'ශුභ අංකය', lgLuckyDay: 'ශුභ දිනය',
    lgTrait: 'රාශියේ ස්වභාවය', lgWeek: 'ඉදිරි දින 7',
    lgWeekNote: 'සෑම දවසකම මධ්‍යාහ්නයේ චන්ද්‍ර ස්ථානය අනුව. ⚠ = චන්ද්‍රාෂ්ටම දිනය.',
    lgC8: 'චන්ද්‍රාෂ්ටම', lgOutOf: '5න් {0}',
    lgCompatH: 'චන්ද්‍ර රාශිය සමඟ ගැළපීම',
    lgCompatTip: 'මූලද්‍රව්‍ය සහ රාශි පිහිටීම මත පදනම් වූ සරල සැසඳීමකි.',
    lgCopied: 'පලාපලය පිටපත් කරන ලදී', lgPickDateL: 'වෙනත් දිනයක පලාපල බලන්න', lgCopy: 'පලාපලය පිටපත් කරන්න',
    lgFindH: 'ඔබේ ලග්නය සොයන්න',
    lgFindSub: 'උපන් දිනය, වේලාව සහ ස්ථානය අනුව ලග්නය, චන්ද්‍ර රාශිය සහ නැකත ගණනය කරයි.',
    lgDate: 'උපන් දිනය', lgTime: 'උපන් වේලාව (දන්නා නම්)', lgPlace: 'උපන් ස්ථානය', lgCalc: 'ගණනය කරන්න',
    lgLagna: 'ලග්නය', lgMoonSign: 'චන්ද්‍ර රාශිය', lgNakshatra: 'නැකත', lgView: 'පලාපල බලන්න',
    lgNeedDate: 'උපන් දිනය ඇතුළත් කරන්න', lgBadDate: 'වලංගු උපන් දිනයක් ඇතුළත් කරන්න',
    lgNoTime: 'උපන් වේලාව නැතිව ලග්නය ගණනය කළ නොහැක. චන්ද්‍ර රාශිය සහ නැකත ගණනය කළේ ඒ දවසේ දහවල් 12ට අනුවයි.',
    lgAmbig: 'ඒ දවසේ චන්ද්‍රයා රාශි දෙකක ගමන් කරන බැවින්, උපන් වේලාව නැතිව නිවැරදි චන්ද්‍ර රාශිය කිව නොහැක ({0} හෝ {1}).',
    lgEdge: 'ලග්නය රාශි සීමාවට ආසන්නයි. උපන් වේලාව විනාඩි කිහිපයකින් වෙනස් නම් ලග්නයත් වෙනස් විය හැක. ජ්‍යෝතිෂවේදියෙකු සමඟ තහවුරු කරගන්න.',
    lgBirthNote: 'ලාහිරි අයනාංශය සහ ශ්‍රී ලංකාවේ එකල පැවති වේලා කලාපය භාවිත කරයි. ලග්නය සෑම පැය 2කට පමණ වරක් වෙනස් වේ.',
    lgDeg: '{0}°{1}′', lgMore: 'වෙනත් අඩවිවල පලාපල (ඔවුන්ගේ අඩවියේම විවෘත වේ)',
    lgNote: 'මෙම පලාපල සාම්ප්‍රදායික චන්ද්‍ර ගෝචර ක්‍රමයට (රාශියට සාපේක්ෂව චන්ද්‍රයාගේ ස්ථානය) පරිගණකයෙන් ගණනය කළ සාමාන්‍ය මාර්ගෝපදේශයකි. ජාතක පත්‍රයක් බලා කරන පෞද්ගලික පලාපල නොවේ. විනෝදය සහ උනන්දුව සඳහා පමණයි. වැදගත් තීරණ සඳහා සුදුසුකම් ලත් ජ්‍යෝතිෂවේදියෙකුගෙන් විමසන්න. කාල ගණනය ආසන්න ය (විනාඩි කිහිපයක වෙනසක් තිබිය හැක). පෝය සහ නිල දින සඳහා ශ්‍රී ලංකා නිල දින දර්ශනය බලන්න.',
    lgSigns: [
      { n: 'මේෂ', lord: 'කුජ (අඟහරු)', el: 'ගිනි', col: 'රතු', trait: 'ධෛර්යවන්ත, ක්‍රියාශීලී, නායකත්වයට කැමතියි. ඉක්මන් තීරණ ගන්නා නමුත් ඉවසීම අඩුයි.' },
      { n: 'වෘෂභ', lord: 'සිකුරු', el: 'පොළොව', col: 'සුදු / ලා රෝස', trait: 'ස්ථාවර, ඉවසිලිවන්ත, සුවපහසුවට සහ සුන්දරත්වයට ආදරය කරයි. සමහර විට මුරණ්ඩුයි.' },
      { n: 'මිථුන', lord: 'බුධ', el: 'වාතය', col: 'කොළ', trait: 'කතාබහට දක්ෂ, කුතුහලයෙන් පිරි, ඉක්මනින් හැඩ ගැසෙයි. අස්ථිර බවක් පෙනෙන්නට පුළුවන්.' },
      { n: 'කටක', lord: 'චන්ද්‍ර', el: 'ජලය', col: 'සුදු', trait: 'සංවේදී, පවුලට ආදරයෙන්, රැකවරණය දෙන ස්වභාවයක්. හැඟීම් ඉක්මනින් නැඟේ.' },
      { n: 'සිංහ', lord: 'රවි', el: 'ගිනි', col: 'රන්වන් / තැඹිලි', trait: 'ආත්ම ගෞරවය ඉහළයි, නායකත්වය සහ ත්‍යාගශීලිත්වය ඇත. ප්‍රශංසාවට කැමතියි.' },
      { n: 'කන්‍යා', lord: 'බුධ', el: 'පොළොව', col: 'කොළ', trait: 'විශ්ලේෂණශීලී, පිළිවෙළයි, සේවා මනෝභාවයෙන් යුතුයි. අධික ලෙස විවේචනය කිරීමට පුළුවන්.' },
      { n: 'තුලා', lord: 'සිකුරු', el: 'වාතය', col: 'සුදු / ලා නිල්', trait: 'සමබරතාව, සාධාරණත්වය සහ සමාජශීලීත්වය ප්‍රිය කරයි. තීරණ ගැනීමට පමා විය හැක.' },
      { n: 'වෘශ්චික', lord: 'කුජ (අඟහරු)', el: 'ජලය', col: 'තද රතු', trait: 'තීව්‍ර, අධිෂ්ඨානශීලී, රහස්‍යශීලී. හැඟීම් ගැඹුරුයි.' },
      { n: 'ධනු', lord: 'ගුරු', el: 'ගිනි', col: 'කහ', trait: 'ශුභවාදී, නිදහස් චින්තනයක් ඇති, ගවේෂණයට කැමති. ඍජුව කතා කරයි.' },
      { n: 'මකර', lord: 'ශනි (සෙනසුරු)', el: 'පොළොව', col: 'නිල් / කළු', trait: 'විනයගරුක, වගකීම් දරන, දිගුකාලීන ඉලක්ක ඇත. සමහර විට වැඩිපුර බරපතලයි.' },
      { n: 'කුම්භ', lord: 'ශනි (සෙනසුරු)', el: 'වාතය', col: 'නිල්', trait: 'නව අදහස් ඇති, මානව හිතවාදී, ස්වාධීන. සමහර විට දුරස්ථ ලෙස පෙනේ.' },
      { n: 'මීන', lord: 'ගුරු', el: 'ජලය', col: 'කහ', trait: 'දයාවන්ත, නිර්මාණශීලී, අන්තර්ඥානශීලී. සිහින ලෝකයට ඇදී යා හැක.' }
    ],
    lgNaks: ['අස්විද', 'බෙරණ', 'කැති', 'රෙහෙණ', 'මුවසිරස', 'අද', 'පුනාවස', 'පුස', 'ආස්ලෙස', 'මා', 'පුරපල්', 'උතුරුපල්', 'හත', 'සිත', 'සා', 'විසා', 'අනුර', 'දෙට', 'මුල', 'පුරාසල', 'උතුරුසල', 'සුවණ', 'දෙනට', 'සියාවස', 'පුරපෑතා', 'උතුරුපෑතා', 'රේවතී'],
    lgTithis: ['පෑළවිය', 'දුතිය', 'තෘතීය', 'චතුර්ථී', 'පංචමී', 'ෂෂ්ඨී', 'සප්තමී', 'අෂ්ඨමී', 'නවමී', 'දශමී', 'ඒකාදශී', 'ද්වාදශී', 'ත්‍රයෝදශී', 'චතුර්දශී'],
    lgHouses: {
      1: 'චන්ද්‍රයා ඔබේ රාශියේම සිටී. ශරීර සුවය, ආහාර පහසුව සහ මානසික සැහැල්ලුව ලැබෙන දවසක්. හැඟීම් ඉක්මනින් නැඟිය හැකි නිසා සන්සුන්ව කටයුතු කරන්න.',
      2: 'වියදම් සැලසුම් කළාට වඩා වැඩි විය හැකි දවසක්. කථාවේදී සැලකිලිමත් වන්න, ගෘහ තුළ වාද විවාද මඟ හරින්න. ණයට දීම හෝ ගැනීම පසුවට තබන්න.',
      3: 'කැපවීමෙන් කළ වැඩවලට සාර්ථක ප්‍රතිඵල ලැබේ. සහෝදර සහෝදරියන්ගේ සහ මිතුරන්ගේ සහයෝගය ලැබේ. කෙටි ගමන් සහ නව සම්බන්ධතා සඳහා යහපත්.',
      4: 'මානසික අසහනයක් හෝ ගෘහ කටයුතු පිළිබඳ ආතතියක් ඇති විය හැක. වාහන සහ දේපළ කටයුතු සැලකිල්ලෙන් කරන්න. ඉක්මන් තීරණ නොගන්න.',
      5: 'වැඩවල සුළු බාධා හෝ කාංසාවක් දැනෙන්නට පුළුවන්. දරුවන්ගේ සහ අධ්‍යාපන කටයුතු ගැන අවධානය යොමු කරන්න. අනවශ්‍ය අවදානම් මඟ හරින්න.',
      6: 'විරුද්ධවාදීන්ට වඩා ඉදිරියෙන් සිටින දවසක්. සෞඛ්‍ය ගැටළු සහ ණය බර සමනය වේ. තරඟකාරී කටයුතු සහ සෞඛ්‍ය පුරුදු ආරම්භයට හොඳයි.',
      7: 'සහකරු සහකාරිය සහ හවුල් ව්‍යාපාර සම්බන්ධයෙන් සුබ ප්‍රතිඵල. සමාජ හමුවීම්, ගනුදෙනු සහ සබඳතා සඳහා හොඳ දවසක්.',
      8: 'චන්ද්‍රාෂ්ටම දිනයකි. කටයුතුවල බාධා, මානසික වෙහෙස සහ සුළු සෞඛ්‍ය ගැටළු ඇති විය හැක. විශාල ගනුදෙනු, දීර්ඝ ගමන් සහ අලුත් ආරම්භයන් මේ දවසට නොතබා සන්සුන් වැඩවලට යොමු වන්න.',
      9: 'ගමන්, අධ්‍යාපන හෝ ආගමික කටයුතුවල බාධා ඇති විය හැක. අධික බලාපොරොත්තු නොතබා ඉවසීමෙන් කටයුතු කරන්න.',
      10: 'රැකියා සහ ව්‍යාපාරික කටයුතුවල සාර්ථකත්වය. ඉහළ නිලධාරීන්ගේ අවධානය සහ ඉලක්ක ඉටුවීම. වැදගත් වැඩ අද කිරීමට සුදුසුයි.',
      11: 'ලාභ ලැබීම්, ආදායම් වර්ධනය සහ මිතුරන්ගේ අනුග්‍රහය. බලාපොරොත්තු ඉටුවන වඩාත්ම සුබ දවස්වලින් එකක්.',
      12: 'වියදම් සහ සුළු අහිමි වීම් වැඩි විය හැක. නින්ද අඩු වීම හෝ ගමන් අතරතුර අපහසුතා ඇති විය හැක. වියදම් පාලනය කරගන්න. පින්කම් වැනි සන්සුන් කටයුතු සුදුසුයි.'
    }
  },
  en: {
    nLagna: 'Horoscope',
    lgH: 'Daily Horoscope',
    lgSub: 'Moon-transit reading for all 12 signs, with Rahu Kalaya, nakshatra and tithi.',
    lgToday: 'Today', lgSelectedDay: 'Selected date', lgBackToday: 'Back to today', lgColombo: 'for Colombo',
    lgMoon: 'Moon sign', lgNak: 'Nakshatra', lgTithi: 'Tithi',
    lgNakMoves: 'Moves to {1} at {0}',
    lgRahu: 'Rahu Kalaya', lgGul: 'Gulika Kalaya', lgYama: 'Yamaganda Kalaya', lgAvoid: 'Avoid starting important work',
    lgSunrise: 'Sunrise', lgSunset: 'Sunset',
    lgMoves: 'Moves to {1} at {0}', lgPada: 'Pada {0}',
    lgPura: 'Waxing', lgAva: 'Waning', lgFullT: 'Full moon', lgNewT: 'New moon',
    lgNextFull: 'Next full moon', lgNextNew: 'Next new moon', lgApprox: 'approx.',
    lgPick: 'Pick your lagna / sign',
    lgSignAria: 'The 12 signs',
    lgReadH: 'Reading', lgMoonHouse: 'Moon is in your house {0}',
    lgAll: 'Overall', lgWork: 'Work · Money', lgLove: 'Love · Family', lgHealth: 'Health',
    lgLord: 'Ruling planet', lgElem: 'Element', lgCol: 'Lucky colour', lgNum: 'Lucky number', lgLuckyDay: 'Lucky day',
    lgTrait: 'About this sign', lgWeek: 'Next 7 days',
    lgWeekNote: "Based on the Moon's position at noon each day. ⚠ = Chandrashtama day.",
    lgC8: 'Chandrashtama', lgOutOf: '{0} out of 5',
    lgCompatH: 'Harmony with Moon sign',
    lgCompatTip: 'Simple comparison based on element and sign house placement.',
    lgCopied: 'Reading copied', lgPickDateL: 'View another date', lgCopy: 'Copy reading',
    lgFindH: 'Find your lagna',
    lgFindSub: 'Enter your birth date, time and place to calculate your lagna (ascendant), Moon sign and nakshatra.',
    lgDate: 'Birth date', lgTime: 'Birth time (if known)', lgPlace: 'Birth place', lgCalc: 'Calculate',
    lgLagna: 'Lagna', lgMoonSign: 'Moon sign', lgNakshatra: 'Nakshatra', lgView: 'View reading',
    lgNeedDate: 'Enter your birth date', lgBadDate: 'Enter a valid birth date',
    lgNoTime: 'Lagna cannot be worked out without a birth time. Moon sign and nakshatra use 12:00 noon of that day.',
    lgAmbig: 'The Moon changes sign during that day, so the Moon sign cannot be known without a birth time ({0} or {1}).',
    lgEdge: 'Your lagna is close to a sign boundary. If your birth time is off by a few minutes it may change. Please confirm with an astrologer.',
    lgBirthNote: 'Uses the Lahiri ayanamsa and the Sri Lanka time zone in force on that date. The lagna changes roughly every 2 hours.',
    lgDeg: '{0}°{1}′', lgMore: 'Horoscopes on other sites (opens on their own site)',
    lgNote: "This is a general guide computed by computer using the traditional Moon-transit (Chandra gochara) method: where the Moon sits relative to your sign. It is not a personal reading from a birth chart. For entertainment and interest only; consult a qualified astrologer for important decisions. Timings are approximate (a few minutes either way). For Poya days and official dates, check the official Sri Lankan calendar.",
    lgSigns: [
      { n: 'Aries', lord: 'Mars', el: 'Fire', col: 'Red', trait: 'Bold, energetic and a natural leader. Quick to decide, short on patience.' },
      { n: 'Taurus', lord: 'Venus', el: 'Earth', col: 'White / pink', trait: 'Steady and patient, loves comfort and beauty. Can be stubborn.' },
      { n: 'Gemini', lord: 'Mercury', el: 'Air', col: 'Green', trait: 'Curious, talkative and quick to adapt. Can seem restless.' },
      { n: 'Cancer', lord: 'Moon', el: 'Water', col: 'White', trait: 'Sensitive, family-minded and protective. Feelings rise quickly.' },
      { n: 'Leo', lord: 'Sun', el: 'Fire', col: 'Gold / orange', trait: 'Proud, generous and a born leader. Enjoys recognition.' },
      { n: 'Virgo', lord: 'Mercury', el: 'Earth', col: 'Green', trait: 'Analytical, orderly and service-minded. Can be over-critical.' },
      { n: 'Libra', lord: 'Venus', el: 'Air', col: 'White / light blue', trait: 'Values balance, fairness and company. May take long to decide.' },
      { n: 'Scorpio', lord: 'Mars', el: 'Water', col: 'Deep red', trait: 'Intense, determined and private. Feels things deeply.' },
      { n: 'Sagittarius', lord: 'Jupiter', el: 'Fire', col: 'Yellow', trait: 'Optimistic, freedom-loving and eager to explore. Speaks plainly.' },
      { n: 'Capricorn', lord: 'Saturn', el: 'Earth', col: 'Blue / black', trait: 'Disciplined and responsible with long-term goals. Can be too serious.' },
      { n: 'Aquarius', lord: 'Saturn', el: 'Air', col: 'Blue', trait: 'Inventive, humane and independent. Can seem distant.' },
      { n: 'Pisces', lord: 'Jupiter', el: 'Water', col: 'Yellow', trait: 'Compassionate, creative and intuitive. Can drift into daydreams.' }
    ],
    lgNaks: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
    lgTithis: ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi'],
    lgHouses: {
      1: 'The Moon is in your own sign. A comfortable day for food and rest with a lighter mood, but feelings run high, so stay calm.',
      2: 'Spending may run higher than planned. Watch your words, avoid arguments at home, and postpone lending or borrowing.',
      3: 'Effort pays off. Siblings and friends help, and short trips and new contacts go well.',
      4: 'Some mental unease or household stress is possible. Handle vehicle and property matters carefully and avoid hasty decisions.',
      5: 'Minor obstacles or worry may come up. Pay attention to children and studies, and avoid unnecessary risks.',
      6: 'You stay ahead of rivals. Health worries and pending debts ease. Good for competitive work and starting health routines.',
      7: 'Favourable for partners and joint ventures. A good day for social meetings, deals and relationships.',
      8: 'A Chandrashtama day (Moon in the 8th). Delays, fatigue and minor health niggles are possible. Keep big deals, long trips and fresh starts for another day and stick to calm tasks.',
      9: 'Delays are possible in travel, studies or religious plans. Keep expectations modest and be patient.',
      10: 'Success at work and in business. Superiors take notice and goals move forward. A good day for important tasks.',
      11: 'Gains, extra income and good support from friends. One of the best days for hopes to come true.',
      12: 'Expenses and small losses are likely, and sleep or travel may be disrupted. Control spending; quiet, charitable activities suit the day.'
    }
  }
};
