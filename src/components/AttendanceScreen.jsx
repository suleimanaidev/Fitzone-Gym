'use client';

import { useMemo, useState } from 'react';
import { getMemberStatus, todayISO, formatDate, formatTime12h, initials } from '@/lib/storage';
import { Icon } from './Icons';

function badgeClass(code) {
  if (code === 'active') return 'badge--active';
  if (code === 'expiring') return 'badge--expiring';
  return 'badge--expired';
}

function shortDaysText(st) {
  if (st.daysRemaining < 0) {
    const d = Math.abs(st.daysRemaining);
    return `${d} ${d === 1 ? 'day' : 'days'} overdue`;
  }
  if (st.daysRemaining === 0) return 'Expires today';
  return `${st.daysRemaining} ${st.daysRemaining === 1 ? 'day' : 'days'} left`;
}

/**
 * Attendance screen (Spec 2 screen 7 & Spec 3.8)
 * - Big search by name or phone, member result with Check In button.
 * - Once per day only: second attempt shows "Already checked in today.".
 * - Expired membership: clear warning + explicit confirm before check-in.
 * - Today's check-in list with name + time; records saved to gym_attendance.
 */
export default function AttendanceScreen({ members, plans, attendance, onCheckIn, onViewMember, onRenewMember }) {
  const [query, setQuery] = useState('');
  // alreadyInfo: { memberName, time } | null (shown after second check-in attempt)
  const [alreadyInfo, setAlreadyInfo] = useState(null);
  // expiredTarget: member object or null (awaiting confirm/cancel on warning banner)
  const [expiredTarget, setExpiredTarget] = useState(null);

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => { map[p.id] = p; });
    return map;
  }, [plans]);

  const today = todayISO();
  const todayRecords = attendance
    .map((a, idx) => ({ ...a, _idx: idx }))
    .filter((a) => a.date === today)
    .sort((a, b) => (a.time === b.time ? a._idx - b._idx : a.time < b.time ? 1 : -1));

  // Map memberId -> today's attendance record (for quick "already checked in" UI)
  const checkedTodayMap = useMemo(() => {
    const map = {};
    const today = todayISO();
    attendance.forEach((a) => {
      if (a.date === today && !map[a.memberId]) map[a.memberId] = a;
    });
    return map;
  }, [attendance]);

  const trimmed = query.trim().toLowerCase();
  const digits = trimmed.replace(/\D/g, '');

  const results = !trimmed
    ? []
    : members.filter((m) => {
        const nameMatch = m.name.toLowerCase().includes(trimmed);
        const phoneMatch = m.phone.toLowerCase().includes(trimmed);
        const digitMatch = digits.length >= 2 && m.phone.replace(/\D/g, '').includes(digits);
        return nameMatch || phoneMatch || digitMatch;
      });

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => { map[m.id] = m; });
    return map;
  }, [members]);

  function handleQueryChange(value) {
    setQuery(value);
    setAlreadyInfo(null);
    setExpiredTarget(null);
  }

  function handleAttemptCheckIn(m) {
    setAlreadyInfo(null);
    setExpiredTarget(null);
    const existing = checkedTodayMap[m.id];

    // Rule 1: Once per day only
    if (existing) {
      setAlreadyInfo({ memberName: m.name, time: existing.time });
      onCheckIn(m.id); // also triggers the exact "Already checked in today." toast
      return;
    }

    // Rule 2: Expired membership requires explicit warning + confirmation first
    const st = getMemberStatus(m);
    if (st.code === 'expired') {
      setExpiredTarget(m);
      return;
    }

    onCheckIn(m.id);
  }

  function handleConfirmExpiredCheckIn() {
    if (!expiredTarget) return;
    const m = expiredTarget;
    setExpiredTarget(null);
    onCheckIn(m.id);
  }

  const expiredDaysOverdue = expiredTarget
    ? Math.abs(getMemberStatus(expiredTarget).daysRemaining)
    : 0;

  return (
    <section className="screen" data-screen="attendance" aria-labelledby="attendance-heading">
      <div className="page-head">
        <div>
          <h1 id="attendance-heading">Attendance</h1>
          <p>Search a member and check them in. Each member can check in once per day.</p>
        </div>
      </div>

      <div className="card attendance-search-card" id="attendance-search-card">
        <div className="attendance-search-box search-box">
          <Icon name="search" className="input-icon" />
          <input
            type="text"
            id="attendance-search"
            className="input attendance-big-input"
            placeholder="Search member by name or phone to check in..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            aria-label="Search member by name or phone for check-in"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear attendance search"
              title="Clear search"
              onClick={() => handleQueryChange('')}
            >
              <Icon name="close" />
            </button>
          )}
        </div>

        {/* Second-attempt inline feedback: exact required message */}
        {alreadyInfo && (
          <div className="alert-inline alert-inline--info" id="already-checked-banner" role="status">
            <Icon name="info" />
            <div className="alert-inline-body">
              <strong>Already checked in today.</strong>
              <span>{alreadyInfo.memberName} checked in at {formatTime12h(alreadyInfo.time)}.</span>
            </div>
            <button
              type="button"
              className="alert-inline-close"
              aria-label="Dismiss message"
              onClick={() => setAlreadyInfo(null)}
            >
              <Icon name="close" />
            </button>
          </div>
        )}

        {/* Expired membership warning + confirm step */}
        {expiredTarget && (
          <div className="expired-warning-banner" id="expired-checkin-warning" role="alert">
            <div className="expired-warning-top">
              <div className="expired-warning-icon"><Icon name="alert" /></div>
              <div>
                <h4>Expired Membership Warning</h4>
                <p>
                  <strong>{expiredTarget.name}</strong>&rsquo;s membership expired{' '}
                  {expiredDaysOverdue > 0 ? `${expiredDaysOverdue} ${expiredDaysOverdue === 1 ? 'day' : 'days'} ago` : 'earlier'}{' '}
                  (end date {formatDate(expiredTarget.endDate)}). Allow check-in anyway?
                </p>
              </div>
            </div>
            <div className="expired-warning-actions">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                id="cancel-expired-checkin"
                onClick={() => setExpiredTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                id="renew-instead-btn"
                onClick={() => {
                  const m = expiredTarget;
                  setExpiredTarget(null);
                  onRenewMember(m);
                }}
              >
                <Icon name="rupee" />
                Renew Fee First
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                id="confirm-expired-checkin"
                onClick={handleConfirmExpiredCheckIn}
              >
                <Icon name="check" />
                Confirm Check-In
              </button>
            </div>
          </div>
        )}

        {!trimmed ? (
          <div className="attendance-hint-state" id="attendance-search-hint">
            <Icon name="attendance" />
            <p>Type a member&rsquo;s name or phone number above to start checking in.</p>
          </div>
        ) : results.length === 0 ? (
          <div className="empty-wrap" id="attendance-empty-state" style={{ padding: '24px 12px 8px' }}>
            <h3 className="empty-title">No members found</h3>
            <p className="empty-sub">No members match &ldquo;{query}&rdquo;. Try another name or phone number.</p>
          </div>
        ) : (
          <ul className="checkin-results" id="checkin-results">
            {results.map((m) => {
              const st = getMemberStatus(m);
              const checkedRec = checkedTodayMap[m.id];
              const plan = planMap[m.planId];
              return (
                <li className="checkin-result-row" key={m.id} data-member-id={m.id}>
                  <button type="button" className="member-cell member-name-btn" onClick={() => onViewMember(m)}>
                    <span className="avatar avatar--member">{initials(m.name)}</span>
                    <span>
                      <span className="member-card-name member-name-text">{m.name}</span>
                      <span className="member-card-phone">{m.phone} · {plan ? plan.name : m.planId}</span>
                    </span>
                  </button>

                  <div className="checkin-result-right">
                    <div className="checkin-status-col">
                      <span className={`badge ${badgeClass(st.code)}`} data-status-code={st.code}>{st.label}</span>
                      <span className={`checkin-days-note ${st.code === 'expired' ? 'days-subtext--overdue' : st.code === 'expiring' ? 'days-subtext--soon' : ''}`}>
                        {shortDaysText(st)}
                      </span>
                    </div>

                    {checkedRec && (
                      <span className="checked-pill" title={`Checked in at ${formatTime12h(checkedRec.time)}`}>
                        <Icon name="check" />
                        {formatTime12h(checkedRec.time)}
                      </span>
                    )}

                    <button
                      type="button"
                      className={`btn btn--sm checkin-btn ${checkedRec ? 'btn--outline' : 'btn--primary'}`}
                      data-checkin-member={m.id}
                      onClick={() => handleAttemptCheckIn(m)}
                    >
                      <Icon name={checkedRec ? 'check' : 'attendance'} />
                      Check In
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Today's check-ins */}
      <div className="card today-checkins-card" id="today-checkins-card">
        <div className="card-header today-checkins-header">
          <div>
            <h3>Today&rsquo;s Check-Ins</h3>
            <p className="muted-text">Latest check-ins appear first. This count matches the Dashboard.</p>
          </div>
          <span className="today-count-badge" id="today-checkin-count">{todayRecords.length}</span>
        </div>

        {todayRecords.length === 0 ? (
          <div className="empty-wrap" id="today-checkins-empty" style={{ padding: '24px 12px' }}>
            <div className="placeholder-icon placeholder-icon--green">
              <Icon name="attendance" />
            </div>
            <h3 className="empty-title">No check-ins yet today</h3>
            <p className="empty-sub">Search for a member above and tap Check In to record today&rsquo;s attendance.</p>
          </div>
        ) : (
          <ul className="today-checkins-list" id="today-checkins-list">
            {todayRecords.map((rec) => {
              const m = memberMap[rec.memberId];
              return (
                <li className="today-checkin-item" key={rec.id} data-attendance-id={rec.id}>
                  <div className="today-checkin-left">
                    <span className="avatar avatar--member">{initials(m ? m.name : '?')}</span>
                    <div>
                      {m ? (
                        <button type="button" className="today-checkin-name member-name-btn" onClick={() => onViewMember(m)}>
                          {m.name}
                        </button>
                      ) : (
                        <span className="today-checkin-name">Member (removed)</span>
                      )}
                      <span className="today-checkin-phone">{m ? m.phone : rec.memberId}</span>
                    </div>
                  </div>
                  <div className="today-checkin-time">
                    <Icon name="clock" />
                    <span>{formatTime12h(rec.time)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
