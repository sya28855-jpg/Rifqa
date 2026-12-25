import { timings, rh } from "../data/timings.js";
function ih(e, t, n) {
  let r = timings[e]?.[t - 1]?.[n - 1];
  return r
    ? {
        start: r[0],
        end: r[1],
      }
    : null;
}
var ah = (e) => Object.hasOwn(rh, e),
  reciters = {
    alafasy: [`مشاري راشد العفاسي`, `مشاري العفاسي`, `Alafasy_128kbps`],
    idrees: [`إدريس أبكر`, `إدريس أبكر`],
    husary: [`محمود خليل الحصري`, `محمود الحصري`, `Husary_128kbps`],
    minshawi: [`محمد صديق المنشاوي`, `المنشاوي`, `Minshawy_Murattal_128kbps`],
    abdulbasitmurattal: [
      `عبد الباسط عبد الصمد`,
      `عبد الباسط`,
      `Abdul_Basit_Murattal_192kbps`,
    ],
    mahermuaiqly: [`ماهر المعيقلي`, `ماهر المعيقلي`, `MaherAlMuaiqly128kbps`],
    abdurrahmaansudais: [
      `عبد الرحمن السديس`,
      `السديس`,
      `Abdurrahmaan_As-Sudais_192kbps`,
    ],
    saoodshuraym: [`سعود الشريم`, `سعود الشريم`, `Saood_ash-Shuraym_128kbps`],
    muhammadayyoub: [`محمد أيوب`, `محمد أيوب`, `Muhammad_Ayyoub_128kbps`],
    haitham: [`هيثم الدخين`, `هيثم الدخين`],
    shatri: [
      `أبو بكر الشاطري`,
      `أبو بكر الشاطري`,
      `Abu_Bakr_Ash-Shaatree_128kbps`,
    ],
    yasser: [`ياسر الدوسري`, `ياسر الدوسري`, `Yasser_Ad-Dussary_128kbps`],
    qatami: [`ناصر القطامي`, `ناصر القطامي`, `Nasser_Alqatami_128kbps`],
    akhdar: [`إبراهيم الأخضر`, `إبراهيم الأخضر`],
    mansour: [`منصور السالمي`, `منصور السالمي`],
    badr: [`بدر التركي`, `بدر التركي`],
    baleela: [`بندر بليلة`, `بندر بليلة`],
    ayman: [`أيمن رشدي سويد`, `أيمن سويد`, `Ayman_Sowaid_64kbps`],
  },
  sh = new Set([`ayman`, `yasser`, `qatami`, `shatri`]),
  ch = (e) => String(e).padStart(3, `0`),
  lh = (e) => (Object.hasOwn(reciters, e) ? e : `alafasy`);
function uh(e, t, n, r) {
  let i = lh(r);
  if (ah(i))
    return [
      `https://cdn.mp3quran.net/audio/` + rh[i] + `/r1/` + ch(e) + `.mp3`,
    ];
  let a = ch(e) + ch(t) + `.mp3`;
  return [
    `https://everyayah.com/data/` + reciters[i][2] + `/` + a,
    ...(n > 0 && !sh.has(i)
      ? [
          `https://cdn.islamic.network/quran/audio/128/ar.` +
            i +
            `/` +
            n +
            `.mp3`,
        ]
      : []),
  ];
}
export { ih, ah, reciters, lh, uh };
