const normalizeArabic = (e) =>
    e
      .replace(/[أآإٱ]/g, `ا`)
      .replace(/ى/g, `ي`)
      .replace(/ة/g, `ه`)
      .replace(/[ً-ٰٟۖ-ۭـ]/g, ``)
      .replace(/[٠-٩]/g, (e) => `٠١٢٣٤٥٦٧٨٩`.indexOf(e))
      .trim(),
  arabicNumber = (e) => String(e).replace(/[0-9]/g, (e) => `٠١٢٣٤٥٦٧٨٩`[e]),
  dateKey = (e = 0) => {
    let t = new Date();
    return (
      t.setDate(t.getDate() + e),
      [t.getFullYear(), t.getMonth() + 1, t.getDate()].join(`-`)
    );
  },
  defaultProgress = {
    goal: 7,
    s: 1,
    a: 1,
    marks: {},
    saved: [],
  },
  hijriDate = () =>
    new Intl.DateTimeFormat(`ar-SA-u-ca-islamic-umalqura`, {
      weekday: `long`,
      day: `numeric`,
      month: `long`,
      year: `numeric`,
    }).format(new Date()),
  verseCount = (e) => arabicNumber(e) + (e >= 3 && e <= 10 ? ` آيات` : ` آية`),
  markedToday = (e) =>
    Object.values(e.marks).filter((e) => e === dateKey()).length;
export {
  normalizeArabic,
  arabicNumber,
  dateKey,
  defaultProgress,
  hijriDate,
  verseCount,
  markedToday,
};
