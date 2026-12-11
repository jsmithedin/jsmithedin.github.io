// Helpers for the Evangelion-style labels and home page readouts.

const DIGITS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

// 1-99 as kanji numerals (e.g. 45 -> 四十五); anything else stays arabic.
function kanjiNumeral(n) {
  if (!Number.isInteger(n) || n < 1 || n > 99) return String(n);
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const tensPart = tens === 0 ? "" : (tens === 1 ? "" : DIGITS[tens]) + "十";
  return tensPart + DIGITS[ones];
}

// Post counts for the last `months` calendar months (UTC), oldest first,
// ending with the month containing `now`.
function postsPerMonth(dates, months, now) {
  const counts = Array(months).fill(0);
  for (const d of dates) {
    const ago =
      (now.getUTCFullYear() - d.getUTCFullYear()) * 12 +
      (now.getUTCMonth() - d.getUTCMonth());
    if (ago >= 0 && ago < months) counts[months - 1 - ago]++;
  }
  return counts;
}

// Share of months with at least one post, as a one-decimal percentage.
function syncPercent(activity) {
  if (!activity || !activity.length) return "0.0";
  const active = activity.filter((n) => n > 0).length;
  return ((active / activity.length) * 100).toFixed(1);
}

// Total word count across posts, mod 1000, as a three-digit code.
function triadCode(posts) {
  const words = (posts || []).reduce((sum, p) => {
    const text = (p.content || "").replace(/<[^>]+>/g, " ");
    return sum + text.split(/\s+/).filter(Boolean).length;
  }, 0);
  return String(words % 1000).padStart(3, "0");
}

// 1-based position of `url` in the chronological post list, 0 if absent.
function postNumber(posts, url) {
  return (posts || []).findIndex((p) => p.url === url) + 1;
}

module.exports = { kanjiNumeral, postsPerMonth, syncPercent, triadCode, postNumber };
