'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

/* ───── 상수 ───── */
const EXPENSE_CATEGORIES = [
  { key: 'ingredients', label: '식재료비', emoji: '🥬', range: '30~35%', min: 30, max: 35 },
  { key: 'labor', label: '인건비', emoji: '👤', range: '25~30%', min: 25, max: 30 },
  { key: 'rent', label: '임대/관리', emoji: '🏠', range: '10~15%', min: 10, max: 15 },
  { key: 'utilities', label: '공과금', emoji: '💡', range: '3~5%', min: 3, max: 5 },
  { key: 'delivery', label: '배달수수료', emoji: '🛵', range: '5~15%', min: 5, max: 15 },
  { key: 'card', label: '카드수수료', emoji: '💳', range: '1~2%', min: 1, max: 2 },
  { key: 'supplies', label: '소모품', emoji: '📦', range: '2~3%', min: 2, max: 3 },
  { key: 'marketing', label: '마케팅/광고', emoji: '📢', range: '3~5%', min: 3, max: 5 },
  { key: 'etc', label: '기타(세금등)', emoji: '📋', range: '-', min: 0, max: 999 },
];

/* ───── 유틸 ───── */
function fmt(n) {
  if (!n || n === 0) return '0';
  return Math.round(n).toLocaleString('ko-KR');
}

function fmtShort(n) {
  if (!n || n === 0) return '0원';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 100000000) return sign + (abs / 100000000).toFixed(1).replace(/\.0$/, '') + '억원';
  if (abs >= 10000) return sign + (abs / 10000).toFixed(1).replace(/\.0$/, '') + '만원';
  return sign + fmt(abs) + '원';
}

function getStatus(pct, min, max) {
  if (max >= 999) return { label: '–', color: '#94a3b8' };
  if (pct === 0) return { label: '–', color: '#94a3b8' };
  if (pct <= max) return { label: '적정 ✓', color: '#22c55e' };
  return { label: '높음 ▲', color: '#ef4444' };
}

function getProfitGrade(rate) {
  if (rate >= 20) return { label: '우수', color: '#22c55e', bg: '#052e16' };
  if (rate >= 15) return { label: '양호', color: '#3b82f6', bg: '#172554' };
  if (rate >= 10) return { label: '보통', color: '#f59e0b', bg: '#451a03' };
  return { label: '개선필요', color: '#ef4444', bg: '#450a0a' };
}

const TODAY = new Date();
const TODAY_YEAR = TODAY.getFullYear();
const TODAY_MONTH = TODAY.getMonth();
const TODAY_DAY = TODAY.getDate();

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getMonthLabel(year, month) {
  return `${year}년 ${month + 1}월`;
}

function getStorageKey(year, month) {
  return `ggogcem_${year}_${month}`;
}

function makeEmptyMonth(year, month) {
  const days = getDaysInMonth(year, month);
  const d = {};
  for (let i = 1; i <= days; i++) {
    d[i] = { sales: { total: 0, card: 0, cash: 0 }, expenses: {} };
  }
  return d;
}

/* ───── 입력 스타일 ───── */
const inputBase = {
  width: '100%', padding: '10px 12px', borderRadius: 10,
  border: '1px solid #1e293b', background: '#0f172a',
  color: '#e2e8f0', fontSize: 16, outline: 'none', boxSizing: 'border-box',
};

/* ───── 일별 입력 컴포넌트 ───── */
function DayInput({ day, month, year, sales, expenses, onUpdate, isToday }) {
  const [open, setOpen] = useState(false);
  const [ls, setLs] = useState('');
  const [lc, setLc] = useState('');
  const [lca, setLca] = useState('');
  const [le, setLe] = useState({});
  const rowRef = useRef(null);

  const openEditor = () => {
    setLs(sales?.total || '');
    setLc(sales?.card || '');
    setLca(sales?.cash || '');
    setLe(EXPENSE_CATEGORIES.reduce((a, c) => ({ ...a, [c.key]: expenses?.[c.key] || '' }), {}));
    setOpen(true);
  };

  useEffect(() => {
    if (isToday && rowRef.current) {
      setTimeout(() => {
        rowRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }
  }, [isToday]);

  const totalExp = Object.values(le).reduce((s, v) => s + (Number(v) || 0), 0);
  const net = (Number(ls) || 0) - totalExp;

  const save = () => {
    onUpdate(day, {
      sales: { total: Number(ls) || 0, card: Number(lc) || 0, cash: Number(lca) || 0 },
      expenses: Object.fromEntries(Object.entries(le).map(([k, v]) => [k, Number(v) || 0])),
    });
    setOpen(false);
  };

  const hasSales = (sales?.total || 0) > 0;
  const dayNet = (sales?.total || 0) - Object.values(expenses || {}).reduce((s, v) => s + (v || 0), 0);

  if (!open) {
    return (
      <button ref={rowRef} onClick={openEditor} style={{
        display: 'flex', alignItems: 'center', gap: 8, width: '100%',
        padding: '13px 16px', border: 'none', borderBottom: '1px solid #1e293b',
        background: isToday ? '#0c1929' : 'transparent',
        cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s',
        fontFamily: 'inherit',
      }}>
        <span style={{
          width: 34, height: 34, borderRadius: 9, display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0,
          background: isToday ? '#2563eb' : hasSales ? '#1e3a5f' : '#0f172a',
          color: isToday ? '#fff' : hasSales ? '#93c5fd' : '#475569',
          ...(isToday && !hasSales ? { animation: 'pulse 2s infinite' } : {}),
        }}>{day}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          {hasSales ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 14, color: '#e2e8f0' }}>매출 {fmtShort(sales.total)}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: dayNet >= 0 ? '#22c55e' : '#ef4444' }}>
                {dayNet >= 0 ? '+' : ''}{fmtShort(dayNet)}
              </span>
            </div>
          ) : (
            <span style={{ fontSize: 13, color: isToday ? '#64748b' : '#334155' }}>
              {isToday ? '👆 오늘 매출을 입력하세요' : '터치하여 입력'}
            </span>
          )}
        </div>
        <span style={{ color: '#334155', fontSize: 18 }}>›</span>
      </button>
    );
  }

  return (
    <div style={{
      background: '#0c1929', borderBottom: '1px solid #1e3a5f',
      padding: 16, animation: 'slideDown 0.25s ease',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontWeight: 700, fontSize: 16, color: '#e2e8f0' }}>
          {month + 1}월 {day}일 {isToday && <span style={{ fontSize: 12, color: '#3b82f6' }}>(오늘)</span>}
        </span>
        <button onClick={() => setOpen(false)} style={{
          background: 'none', border: 'none', color: '#64748b', fontSize: 22,
          cursor: 'pointer', padding: '0 4px', fontFamily: 'inherit',
        }}>✕</button>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6, fontWeight: 600, letterSpacing: 1 }}>💰 매출</div>
        <input type="number" inputMode="numeric" placeholder="총 매출액" value={ls} onChange={(e) => setLs(e.target.value)} style={inputBase} autoFocus />
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input type="number" inputMode="numeric" placeholder="카드 매출" value={lc} onChange={(e) => setLc(e.target.value)} style={{ ...inputBase, flex: 1 }} />
          <input type="number" inputMode="numeric" placeholder="현금 매출" value={lca} onChange={(e) => setLca(e.target.value)} style={{ ...inputBase, flex: 1 }} />
        </div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6, fontWeight: 600, letterSpacing: 1 }}>💸 지출 <span style={{ fontWeight: 400, color: '#475569' }}>없는 항목은 비워두세요</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {EXPENSE_CATEGORIES.map((c) => (
            <div key={c.key} style={{ position: 'relative' }}>
              <label style={{ fontSize: 11, color: '#475569', position: 'absolute', top: 6, left: 10, pointerEvents: 'none' }}>{c.emoji} {c.label}</label>
              <input type="number" inputMode="numeric" value={le[c.key] || ''} onChange={(e) => setLe({ ...le, [c.key]: e.target.value })} style={{ ...inputBase, paddingTop: 22, fontSize: 15 }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 16px', borderRadius: 12, marginBottom: 12,
        background: net >= 0 ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
        border: `1px solid ${net >= 0 ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'}`,
      }}>
        <span style={{ fontSize: 14, color: '#94a3b8' }}>이 날 순수익</span>
        <span style={{ fontSize: 22, fontWeight: 800, color: net >= 0 ? '#22c55e' : '#ef4444' }}>{net >= 0 ? '+' : ''}{fmtShort(net)}</span>
      </div>
      <button onClick={save} style={{
        width: '100%', padding: 14, borderRadius: 12, border: 'none',
        background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff',
        fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
      }}>저장</button>
    </div>
  );
}

/* ───── 메인 앱 ───── */
export default function Home() {
  const [tab, setTab] = useState('input');
  const [viewYear, setViewYear] = useState(TODAY_YEAR);
  const [viewMonth, setViewMonth] = useState(TODAY_MONTH);
  const [data, setData] = useState(() => makeEmptyMonth(TODAY_YEAR, TODAY_MONTH));
  const [loaded, setLoaded] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [showSetup, setShowSetup] = useState(false);
  const scrollRef = useRef(null);

  const isCurrentMonth = viewYear === TODAY_YEAR && viewMonth === TODAY_MONTH;
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const monthLabel = getMonthLabel(viewYear, viewMonth);
  const storageKey = getStorageKey(viewYear, viewMonth);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) { setData(JSON.parse(saved)); }
      else { setData(makeEmptyMonth(viewYear, viewMonth)); }
      const name = localStorage.getItem('ggogcem_store');
      if (name) setStoreName(name);
      else if (!loaded) setShowSetup(true);
    } catch (e) { setData(makeEmptyMonth(viewYear, viewMonth)); }
    setLoaded(true);
  }, [viewYear, viewMonth, storageKey]);

  useEffect(() => {
    if (loaded) {
      try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch (e) {}
    }
  }, [data, loaded, storageKey]);

  const handleUpdate = useCallback((day, val) => {
    setData((prev) => ({ ...prev, [day]: val }));
  }, []);

  const saveStore = (name) => {
    setStoreName(name);
    try { localStorage.setItem('ggogcem_store', name); } catch (e) {}
    setShowSetup(false);
  };

  const goMonth = (dir) => {
    let m = viewMonth + dir, y = viewYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    if (y > TODAY_YEAR || (y === TODAY_YEAR && m > TODAY_MONTH)) return;
    setViewYear(y);
    setViewMonth(m);
  };

  const goToday = () => { setViewYear(TODAY_YEAR); setViewMonth(TODAY_MONTH); };

  const totalSales = Object.values(data).reduce((s, d) => s + (d.sales?.total || 0), 0);
  const totalExpByCategory = EXPENSE_CATEGORIES.reduce((a, c) => {
    a[c.key] = Object.values(data).reduce((s, d) => s + (d.expenses?.[c.key] || 0), 0); return a;
  }, {});
  const totalExp = Object.values(totalExpByCategory).reduce((s, v) => s + v, 0);
  const netProfit = totalSales - totalExp;
  const profitRate = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;
  const expRate = totalSales > 0 ? (totalExp / totalSales) * 100 : 0;
  const bizDays = Object.values(data).filter((d) => d.sales?.total > 0).length;
  const avgDailyProfit = bizDays > 0 ? netProfit / bizDays : 0;
  const avgDailySales = bizDays > 0 ? totalSales / bizDays : 0;
  const grade = getProfitGrade(profitRate);

  if (!loaded) return (<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#475569' }}>로딩 중...</div>);

  if (showSetup) return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🧮</div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8, color: '#f8fafc' }}>꼭셈</h1>
      <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 4 }}>사장님, 꼭 셈하세요!</p>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 32, textAlign: 'center' }}>매장 이름을 입력하시면<br />바로 시작할 수 있어요!</p>
      <form onSubmit={(e) => { e.preventDefault(); const v = e.target.elements.name.value.trim(); if (v) saveStore(v); }} style={{ width: '100%', maxWidth: 300 }}>
        <input name="name" placeholder="매장 이름 (예: 아롱하다)" style={{ ...inputBase, textAlign: 'center', fontSize: 18, padding: 14, marginBottom: 12 }} autoFocus />
        <button type="submit" style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>시작하기</button>
      </form>
      <p style={{ fontSize: 11, color: '#334155', marginTop: 24 }}>꼭셈 | 꼭 셈해야 남는 장사</p>
    </div>
  );

  const navBtn = { width: 36, height: 36, borderRadius: 10, border: '1px solid #1e293b', background: '#0f172a', color: '#94a3b8', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' };

  return (
    <div ref={scrollRef} style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh' }}>
      {/* 헤더 */}
      <div style={{ padding: '20px 20px 16px', background: 'linear-gradient(180deg, #0f172a 0%, #020617 100%)', borderBottom: '1px solid #1e293b' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: '#475569', letterSpacing: 2, fontWeight: 600 }}>{storeName || '꼭셈'}</div>
          <button onClick={() => setShowSetup(true)} style={{ padding: '6px 12px', borderRadius: 8, background: '#1e293b', border: 'none', fontSize: 13, fontWeight: 600, color: '#94a3b8', cursor: 'pointer', fontFamily: 'inherit' }}>⚙️</button>
        </div>

        {/* ◀ 2025년 3월 ▶ 월 네비게이션 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 14 }}>
          <button onClick={() => goMonth(-1)} style={navBtn}>◀</button>
          <button onClick={goToday} style={{
            padding: '8px 20px', borderRadius: 10, border: 'none',
            background: isCurrentMonth ? '#2563eb' : '#1e293b',
            color: isCurrentMonth ? '#fff' : '#e2e8f0',
            fontSize: 17, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
            minWidth: 160, transition: 'all 0.2s',
          }}>
            {monthLabel}
            {isCurrentMonth && <span style={{ fontSize: 11, fontWeight: 500, marginLeft: 6, opacity: 0.7 }}>이번달</span>}
          </button>
          <button onClick={() => goMonth(1)} style={{ ...navBtn, color: isCurrentMonth ? '#334155' : '#94a3b8', cursor: isCurrentMonth ? 'not-allowed' : 'pointer', opacity: isCurrentMonth ? 0.3 : 1 }}>▶</button>
        </div>

        {!isCurrentMonth && (
          <button onClick={goToday} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px dashed #334155', background: 'transparent', color: '#64748b', fontSize: 12, cursor: 'pointer', marginBottom: 8, fontFamily: 'inherit' }}>
            📅 이번 달로 돌아가기
          </button>
        )}

        {/* 상단 요약 */}
        {totalSales > 0 ? (
          <div style={{ padding: '14px 16px', borderRadius: 14, background: `linear-gradient(135deg, ${grade.bg}, #0f172a)`, border: `1px solid ${grade.color}33`, animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>{isCurrentMonth ? '이번 달 순수익' : `${viewMonth + 1}월 순수익`}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: netProfit >= 0 ? '#f8fafc' : '#ef4444' }}>{fmtShort(netProfit)}</div>
              </div>
              <div style={{ padding: '6px 14px', borderRadius: 20, background: `${grade.color}22`, color: grade.color, fontSize: 14, fontWeight: 700 }}>{profitRate.toFixed(1)}% {grade.label}</div>
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
              <span style={{ fontSize: 12, color: '#64748b' }}>매출 {fmtShort(totalSales)}</span>
              <span style={{ fontSize: 12, color: '#64748b' }}>지출 {fmtShort(totalExp)}</span>
              <span style={{ fontSize: 12, color: '#64748b' }}>영업 {bizDays}일</span>
            </div>
          </div>
        ) : (
          <div style={{ padding: '20px 16px', borderRadius: 14, textAlign: 'center', background: '#0f172a', border: '1px dashed #1e293b' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{isCurrentMonth ? '👇' : '📋'}</div>
            <div style={{ fontSize: 14, color: '#64748b' }}>
              {isCurrentMonth ? <>아래에서 오늘 날짜를 터치하고<br />매출을 입력해 보세요!</> : <>{viewMonth + 1}월에는 입력된 데이터가 없어요</>}
            </div>
          </div>
        )}
      </div>

      {/* 탭 */}
      <div style={{ display: 'flex', padding: '0 16px', gap: 4, background: '#020617', borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, zIndex: 10 }}>
        {[{ id: 'input', label: '📝 일일 입력', count: bizDays }, { id: 'report', label: '📊 월간 결산' }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '14px 0', border: 'none', cursor: 'pointer', background: 'transparent', fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
            color: tab === t.id ? '#3b82f6' : '#475569',
            borderBottom: tab === t.id ? '2px solid #3b82f6' : '2px solid transparent', transition: 'all 0.2s',
          }}>{t.label} {t.count > 0 && <span style={{ fontSize: 11, color: '#475569' }}>({t.count})</span>}</button>
        ))}
      </div>

      {/* 일일 입력 */}
      {tab === 'input' && (
        <div>
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
            <DayInput key={`${viewYear}-${viewMonth}-${day}`} day={day} month={viewMonth} year={viewYear}
              isToday={isCurrentMonth && day === TODAY_DAY}
              sales={data[day]?.sales} expenses={data[day]?.expenses} onUpdate={handleUpdate} />
          ))}
          <div style={{ height: 100 }} />
        </div>
      )}

      {/* 월간 결산 */}
      {tab === 'report' && (
        <div style={{ padding: 16, animation: 'fadeIn 0.3s ease' }}>
          {totalSales === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#475569' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: '#64748b' }}>아직 입력된 데이터가 없어요</div>
              <div style={{ fontSize: 14 }}>일일 입력 탭에서 매출/지출을 먼저 입력해 주세요</div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 13, color: '#64748b', fontWeight: 600, letterSpacing: 1, marginBottom: 12 }}>★ {monthLabel} 핵심 결과</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { label: '총 매출', value: fmtShort(totalSales), sub: `영업 ${bizDays}일` },
                    { label: '총 지출', value: fmtShort(totalExp), sub: `지출률 ${expRate.toFixed(1)}%` },
                    { label: '💰 순수익', value: fmtShort(netProfit), sub: `순수익률 ${profitRate.toFixed(1)}%`, hl: true },
                    { label: '📅 일평균 순수익', value: fmtShort(avgDailyProfit), sub: `매출 ${fmtShort(avgDailySales)}` },
                  ].map((m, i) => (
                    <div key={i} style={{ padding: 16, borderRadius: 14, background: m.hl ? `linear-gradient(135deg, ${grade.bg}, #0f172a)` : '#0f172a', border: m.hl ? `1px solid ${grade.color}33` : '1px solid #1e293b' }}>
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{m.label}</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: m.hl ? (netProfit >= 0 ? grade.color : '#ef4444') : '#e2e8f0' }}>{m.value}</div>
                      <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{m.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: 13, color: '#64748b', fontWeight: 600, letterSpacing: 1, marginBottom: 12 }}>■ 항목별 지출 분석</h3>
                <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid #1e293b' }}>
                  {EXPENSE_CATEGORIES.map((c, i) => {
                    const amt = totalExpByCategory[c.key] || 0;
                    const pct = totalSales > 0 ? (amt / totalSales) * 100 : 0;
                    const status = getStatus(pct, c.min, c.max);
                    const barW = totalExp > 0 ? (amt / totalExp) * 100 : 0;
                    return (
                      <div key={c.key} style={{ padding: '14px 16px', borderBottom: i < EXPENSE_CATEGORIES.length - 1 ? '1px solid #1e293b' : 'none', background: '#0f172a' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontSize: 14, color: '#cbd5e1' }}>{c.emoji} {c.label}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: status.color }}>{status.label}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0' }}>{fmtShort(amt)}</span>
                          <span style={{ fontSize: 12, color: '#64748b' }}>{pct.toFixed(1)}% <span style={{ color: '#475569' }}>({c.range})</span></span>
                        </div>
                        {amt > 0 && (
                          <div style={{ height: 4, borderRadius: 2, background: '#1e293b', overflow: 'hidden' }}>
                            <div style={{ height: '100%', borderRadius: 2, width: `${Math.min(barW, 100)}%`, background: status.color, transition: 'width 0.5s ease' }} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div style={{ padding: '14px 16px', background: '#0c1929', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#94a3b8' }}>지출 합계</span>
                    <span style={{ fontSize: 16, fontWeight: 800, color: '#f8fafc' }}>{fmtShort(totalExp)}</span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 20, padding: '14px 16px', borderRadius: 12, background: '#0f172a', border: '1px solid #1e293b' }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>💡 순수익률 기준</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[{ label: '20%↑ 우수', color: '#22c55e' }, { label: '15~20% 양호', color: '#3b82f6' }, { label: '10~15% 보통', color: '#f59e0b' }, { label: '10%↓ 개선필요', color: '#ef4444' }].map((g) => (
                    <span key={g.label} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, background: `${g.color}15`, color: g.color, fontWeight: 600 }}>{g.label}</span>
                  ))}
                </div>
              </div>
            </>
          )}
          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: '#334155', paddingBottom: 40 }}>꼭셈 v1.0 · 꼭 셈해야 남는 장사</div>
        </div>
      )}
    </div>
  );
}
