/**
 * Builds a single, concise, action-oriented deadline reminder line for emails/notifications.
 */

/**
 * Label for the exact instant used in deadline checks (UTC, matches getEffectiveDueAt).
 * Avoids server-local toLocaleString shifting the date/time vs the stored due instant.
 */
function formatEffectiveDueLabel(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()];
  const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][
    d.getUTCMonth()
  ];
  const day = d.getUTCDate();
  const y = d.getUTCFullYear();
  const h = String(d.getUTCHours()).padStart(2, '0');
  const m = String(d.getUTCMinutes()).padStart(2, '0');
  return `${wd}, ${mo} ${day}, ${y} at ${h}:${m} UTC`;
}

function progressClause(current, target, unit) {
  const t = Math.max(1, Number(target) || 1);
  const c = Math.min(Math.max(0, Number(current) || 0), t);
  const pct = Math.round((c / t) * 100);
  const u = (unit || 'units').trim();

  if (pct >= 80) {
    return ` You're nearly done (${c}/${t} ${u})—close it out now.`;
  }
  if (pct < 30) {
    return ` Progress is still low (${c}/${t} ${u})—block time today and move it forward.`;
  }
  return ` You're at ${c}/${t} ${u}—keep going.`;
}

/**
 * Combine goal deadline calendar day with notifications.reminderTime (HH:mm).
 * Uses UTC date parts from stored deadline so date-only values (e.g. API ISO midnight) stay on the intended calendar day;
 * reminderTime is then applied on that same calendar day in UTC (consistent with how deadlines are usually stored).
 */
function getEffectiveDueAt(deadline, reminderTime) {
  const base = new Date(deadline);
  if (Number.isNaN(base.getTime())) return base;

  const match = String(reminderTime || '23:59').match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  const hh = match ? parseInt(match[1], 10) : 23;
  const mm = match ? parseInt(match[2], 10) : 59;

  return new Date(
    Date.UTC(
      base.getUTCFullYear(),
      base.getUTCMonth(),
      base.getUTCDate(),
      hh,
      mm,
      0,
      0
    )
  );
}

function hoursUntil(dateA, dateB) {
  return (dateA - dateB) / (1000 * 60 * 60);
}

function timeLeftPhrase(hours) {
  if (hours <= 0) return '';
  if (hours < 1) return 'less than an hour';
  if (hours < 24) return `${Math.max(1, Math.round(hours))} hour${Math.round(hours) === 1 ? '' : 's'}`;
  const days = hours / 24;
  if (days < 2) return 'about 1 day';
  return `about ${Math.round(days)} days`;
}

/**
 * @param {object} opts
 * @param {string} [opts.userName]
 * @param {string} opts.goalTitle
 * @param {Date} opts.effectiveDueAt
 * @param {number} [opts.current]
 * @param {number} [opts.target]
 * @param {string} [opts.unit]
 * @param {Date} [opts.now]
 */
function buildPersonalizedDeadlineReminderMessage(opts) {
  const now = opts.now || new Date();
  const name = (opts.userName && String(opts.userName).trim()) || 'there';
  const title = String(opts.goalTitle || 'your goal').trim();
  const dueLabel = formatEffectiveDueLabel(opts.effectiveDueAt);
  const hrs = hoursUntil(opts.effectiveDueAt, now);
  const pLine = progressClause(opts.current, opts.target, opts.unit);

  if (hrs < 0) {
    return `${name}, you crossed your deadline kindly finish intended task`;
  }

  if (hrs < 24) {
    const left = timeLeftPhrase(hrs);
    if (hrs <= 1) {
      return `${name}, urgent: "${title}" is due ${dueLabel}—only ${left} left.${pLine} Do the next step immediately.`;
    }
    return `${name}, "${title}" is due ${dueLabel}—${left} remaining.${pLine} Act today so you don't miss it.`;
  }

  if (hrs < 72) {
    const left = timeLeftPhrase(hrs);
    return `${name}, heads-up: "${title}" is due ${dueLabel}—${left} to go.${pLine} Schedule focused work this week.`;
  }

  const left = timeLeftPhrase(hrs);
  return `${name}, "${title}" is due ${dueLabel}—you still have ${left}.${pLine} Keep a steady pace—you've got this.`;
}

module.exports = {
  getEffectiveDueAt,
  buildPersonalizedDeadlineReminderMessage,
  hoursUntil,
  formatEffectiveDueLabel
};
