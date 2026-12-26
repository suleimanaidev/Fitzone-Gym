'use client';

import { useEffect, useMemo, useState } from 'react';
import { getMemberStatus, formatDate, initials, todayISO } from '@/lib/storage';
import { Icon } from './Icons';

function badgeClass(code) {
  if (code === 'active') return 'badge--active';
  if (code === 'expiring') return 'badge--expiring';
  return 'badge--expired';
}

function daysLabel(st) {
  const d = st.daysRemaining;
  if (d < 0) return `${Math.abs(d)} ${Math.abs(d) === 1 ? 'day' : 'days'} overdue`;
  if (d === 0) return 'Expires today';
  return `${d} ${d === 1 ? 'day' : 'days'} left`;
}

function daysTextClass(code) {
  if (code === 'expired') return 'days-subtext days-subtext--overdue';
  if (code === 'expiring') return 'days-subtext days-subtext--soon';
  return 'days-subtext';
}

export default function MembersScreen({ members, plans, onAddClick, onEditClick, onDeleteClick, onViewMember, onPayMember }) {
  const [query, setQuery] = useState('');
  // Forces recalculation on tab focus / visibility return (dates are never stored)
  const [, setStatusTick] = useState(0);

  useEffect(() => {
    function refreshStatuses() { setStatusTick((t) => t + 1); }
    window.addEventListener('focus', refreshStatuses);
    document.addEventListener('visibilitychange', refreshStatuses);
    return () => {
      window.removeEventListener('focus', refreshStatuses);
      document.removeEventListener('visibilitychange', refreshStatuses);
    };
  }, []);

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => { map[p.id] = p; });
    return map;
  }, [plans]);

  const today = todayISO();
  const trimmedQuery = query.trim().toLowerCase();
  const queryDigits = trimmedQuery.replace(/\D/g, '');

  // Spec 3.3: instant filter by name or phone
  const filteredMembers = useMemo(() => {
    if (!trimmedQuery) return members;
    return members.filter((m) => {
      const nameMatch = m.name.toLowerCase().includes(trimmedQuery);
      const phoneMatch = m.phone.toLowerCase().includes(trimmedQuery);
      const digitMatch = queryDigits.length >= 2 && m.phone.replace(/\D/g, '').includes(queryDigits);
      return nameMatch || phoneMatch || digitMatch;
    });
  }, [members, trimmedQuery, queryDigits]);

  function renderStatus(member) {
    const st = getMemberStatus(member, today); // 3.4: calculated from current date, never stored
    return { st, badgeCls: badgeClass(st.code) };
  }

  return (
    <section className="screen" data-screen="members" aria-labelledby="members-page-heading">
      <div className="page-head">
        <div>
          <h1 id="members-page-heading">Members</h1>
          <p>Manage gym members, plans and membership expiry dates.</p>
        </div>
        <button type="button" id="add-member-btn" className="btn btn--primary" onClick={onAddClick}>
          <Icon name="plus" />
          Add Member
        </button>
      </div>

      <div className="card members-card">
        <div className="members-toolbar">
          <div className="search-box">
            <Icon name="search" className="input-icon" />
            <input
              type="text"
              id="member-search"
              className="input"
              placeholder="Search by name or phone..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search members by name or phone"
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                title="Clear search"
                onClick={() => setQuery('')}
              >
                <Icon name="close" />
              </button>
            )}
          </div>
          <p className="result-count" id="members-result-count">
            Showing <strong>{filteredMembers.length}</strong> of <strong>{members.length}</strong> members
          </p>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="empty-wrap" id="members-empty-state">
            <div className="placeholder-icon placeholder-icon--blue">
              <Icon name={members.length === 0 ? 'users' : 'search'} />
            </div>
            <h3 className="empty-title">{members.length === 0 ? 'No members yet' : 'No members found'}</h3>
            <p className="empty-sub">
              {members.length === 0
                ? 'Add your first member to start tracking memberships and expiry dates.'
                : `No members match "${query}". Try searching another name or phone number.`}
            </p>
            <div className="empty-actions">
              {members.length > 0 && (
                <button type="button" className="btn btn--outline" onClick={() => setQuery('')}>
                  Clear Search
                </button>
              )}
              <button type="button" className="btn btn--primary" onClick={onAddClick}>
                <Icon name="plus" />
                Add Member
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop table (>= 769px) */}
            <div className="members-desktop-table members-table">
              <div className="table-wrap">
                <table className="table" id="members-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Phone</th>
                      <th>Plan</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((m) => {
                      const { st, badgeCls } = renderStatus(m);
                      const plan = planMap[m.planId];
                      return (
                        <tr key={m.id} data-member-id={m.id}>
                          <td>
                            <button type="button" className="member-cell member-name-btn" onClick={() => onViewMember(m)} title="View member details & payment history">
                              <span className="avatar avatar--member">{initials(m.name)}</span>
                              <span className="member-name-text">{m.name}</span>
                            </button>
                          </td>
                          <td>{m.phone}</td>
                          <td>{plan ? plan.name : m.planId}</td>
                          <td>
                            <div>{formatDate(m.endDate)}</div>
                            <div className={daysTextClass(st.code)}>{daysLabel(st)}</div>
                          </td>
                          <td>
                            <span className={`badge ${badgeCls}`} data-status-code={st.code}>{st.label}</span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="icon-btn pay-member-btn"
                                onClick={() => onPayMember(m)}
                                aria-label={`Record payment for ${m.name}`}
                              >
                                <Icon name="rupee" />
                                <span>Pay</span>
                              </button>
                              <button
                                type="button"
                                className="icon-btn edit-member-btn"
                                onClick={() => onEditClick(m)}
                                aria-label={`Edit ${m.name}`}
                              >
                                <Icon name="edit" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                className="icon-btn icon-btn--danger delete-member-btn"
                                onClick={() => onDeleteClick(m)}
                                aria-label={`Delete ${m.name}`}
                              >
                                <Icon name="trash" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile cards (<= 768px) */}
            <div className="member-cards" id="members-mobile-cards">
              {filteredMembers.map((m) => {
                const { st, badgeCls } = renderStatus(m);
                const plan = planMap[m.planId];
                return (
                  <article className="member-card" key={m.id} data-member-id={m.id}>
                    <div className="member-card-top">
                      <button type="button" className="member-cell member-name-btn member-name-btn--card" onClick={() => onViewMember(m)}>
                        <span className="avatar avatar--member">{initials(m.name)}</span>
                        <span>
                          <span className="member-card-name member-name-text">{m.name}</span>
                          <span className="member-card-phone">{m.phone}</span>
                        </span>
                      </button>
                      <span className={`badge ${badgeCls}`} data-status-code={st.code}>{st.label}</span>
                    </div>
                    <div className="member-card-meta">
                      <span>Plan: <strong>{plan ? plan.name : m.planId}</strong></span>
                      <span>Ends: <strong>{formatDate(m.endDate)}</strong></span>
                      <span className={daysTextClass(st.code)} style={{ marginTop: 0, fontSize: 13 }}>{daysLabel(st)}</span>
                    </div>
                    <div className="member-card-actions member-card-actions--3">
                      <button type="button" className="icon-btn pay-member-btn" onClick={() => onPayMember(m)}>
                        <Icon name="rupee" />
                        <span>Pay</span>
                      </button>
                      <button type="button" className="icon-btn edit-member-btn" onClick={() => onEditClick(m)}>
                        <Icon name="edit" />
                        <span>Edit</span>
                      </button>
                      <button type="button" className="icon-btn icon-btn--danger delete-member-btn" onClick={() => onDeleteClick(m)}>
                        <Icon name="trash" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
