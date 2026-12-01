'use strict';

// `{% age "1996-12-10" %}` renders the age in years at build time, evaluated in the
// site's timezone (config.timezone) so a UTC CI build flips on the same day as a local one.
// A bare year ("1996") is accepted when the exact date should stay private; it treats the
// birthday as 1 January, so the age increments on New Year's Day.
hexo.extend.tag.register('age', (args) => {
  const input = String(args[0] || '').trim();
  const full = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
  const yearOnly = /^(\d{4})$/.exec(input);
  if (!full && !yearOnly) {
    throw new Error(`age tag: expected "YYYY-MM-DD" or "YYYY", got "${input}"`);
  }

  const birth = {
    year: Number(full ? full[1] : yearOnly[1]),
    month: full ? Number(full[2]) : 1,
    day: full ? Number(full[3]) : 1,
  };
  const check = new Date(Date.UTC(birth.year, birth.month - 1, birth.day));
  if (check.getUTCFullYear() !== birth.year || check.getUTCMonth() !== birth.month - 1 || check.getUTCDate() !== birth.day) {
    throw new Error(`age tag: "${input}" is not a real calendar date`);
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: hexo.config.timezone || 'UTC',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const today = { year: get('year'), month: get('month'), day: get('day') };

  let age = today.year - birth.year;
  if (today.month < birth.month || (today.month === birth.month && today.day < birth.day)) age -= 1;
  return String(age);
}, { ends: false });
