export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const won = value => Number(value || 0).toLocaleString('ko-KR') + '원';
export function koreanAmount(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0 || n > 999999999999) return '';
  if (!n) return '0원';
  return [[100000000,'억'],[10000,'만'],[1,'']].map(([unit,label]) => {
    const part = Math.floor(n / unit) % (unit === 100000000 ? 10000 : 10000);
    return part ? part.toLocaleString('ko-KR') + label : '';
  }).filter(Boolean).join(' ') + ' 원';
}
export function monthFlows(items, year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  let income = 0, expense = 0;
  return Array.from({length: days}, (_, index) => {
    const day = index + 1;
    for (const item of items) if (Math.min(Number(item.day), days) === day) {
      if (item.category === '수입') income += Number(item.amount);
      else expense += Number(item.amount);
    }
    return {day, income, expense};
  });
}
export function nextPayment(day, now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth();
  let result = new Date(y,m,Math.min(Number(day),new Date(y,m+1,0).getDate()));
  if(dateKey(result) < dateKey(now)) result = new Date(y,m+1,Math.min(Number(day),new Date(y,m+2,0).getDate()));
  return dateKey(result);
}
export function appliesToday(rule, date = new Date()) {
  return rule.enabled && (rule.days === '매일' || rule.days === ([0,6].includes(date.getDay()) ? '주말' : '평일'));
}
export function validUrl(value) {
  if (!value) return true;
  try { return ['http:','https:'].includes(new URL(value).protocol); } catch { return false; }
}
export function validateData(data) {
  const kinds = ['rules','plans','wishes','money'], ids = new Set();
  if (!data || !kinds.every(k => Array.isArray(data[k]) && data[k].length <= 10000)) return false;
  for(const kind of kinds) for(const x of data[kind]) {
    if(!x || typeof x.id !== 'string' || !/^[\w-]{1,100}$/.test(x.id) || ids.has(x.id)) return false;
    ids.add(x.id);
    if(typeof x.title !== 'string' || x.title.length > 200 || typeof x.category !== 'string' || x.category.length > 100) return false;
    if(['rules','plans'].includes(kind)) {
      if(typeof x.action !== 'string' || !x.action.trim() || x.action.length > 200 || typeof x.duration !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) return false;
    }
    if(kind === 'rules' && (!['맥락','시간'].includes(x.type) || !['매일','평일','주말'].includes(x.days) || typeof x.enabled !== 'boolean' || typeof x.trigger !== 'string' || x.trigger.length > 200 || (x.type === '맥락' && !x.trigger.trim()))) return false;
    if(kind === 'plans') {
      if(!['하루','주','달','1년','10년'].includes(x.period) || !/^\d{4}-\d{2}-\d{2}$/.test(x.date) || Number.isNaN(new Date(x.date+'T12:00').valueOf()) || dateKey(new Date(x.date+'T12:00')) !== x.date) return false;
    }
    if(['money','wishes'].includes(kind) && (!Number.isSafeInteger(Number(x.amount)) || Number(x.amount) < 0 || Number(x.amount) > 999999999999)) return false;
    if(kind === 'money' && (!Number.isInteger(Number(x.day)) || Number(x.day) < 1 || Number(x.day) > 31 || !['수입','고정지출','구독료','생활 필수품'].includes(x.category))) return false;
    if(kind === 'wishes' && (!validUrl(x.url) || !['사고 싶은 것','사야 하는 것'].includes(x.category))) return false;
  }
  return true;
}
export const actionSentence = action => ({'물 한 잔 마시기':'물 한 잔을 마신다','책 읽기':'책을 읽는다','산책하기':'산책한다','가볍게 산책하기':'가볍게 산책한다','스트레칭하기':'스트레칭한다','공부하기':'공부한다','집 정리하기':'집을 정리한다','잠시 쉬기':'잠시 쉰다','게임 기획하기':'게임을 기획한다','저축하기':'저축한다'}[action] || `‘${action}’을 실천한다`);
