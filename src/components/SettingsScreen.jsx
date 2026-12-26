'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';
import ConfirmDialog from './ConfirmDialog';

const MAX_GYM_NAME_LENGTH = 60;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function ActionIcon({ name }) {
  if (name === 'download') {
    return (
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 16.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === 'upload') {
    return (
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 12a8.5 8.5 0 0 1 14.6-5.9L20.5 8.5M20.5 4v4.5H16M20.5 12a8.5 8.5 0 0 1-14.6 5.9L3.5 15.5M3.5 20v-4.5H8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidISODate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/**
 * Validate and normalize a parsed JSON backup (Spec 3.9).
 * Primary format uses the exact localStorage keys from spec section 5
 * (gym_settings, gym_plans, gym_members, gym_payments, gym_attendance).
 * Accepts the equivalent camelCase keys as a fallback.
 * Nothing is written to storage here — invalid files return { ok: false }.
 */
function validateBackupData(parsed) {
  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Invalid backup file: the JSON root must be an object.' };
  }

  const rawSettings = parsed.gym_settings ?? parsed.settings;
  const rawPlans = parsed.gym_plans ?? parsed.plans;
  const rawMembers = parsed.gym_members ?? parsed.members;
  const rawPayments = parsed.gym_payments ?? parsed.payments;
  const rawAttendance = parsed.gym_attendance ?? parsed.attendance;

  if (
    rawSettings === undefined ||
    !Array.isArray(rawPlans) ||
    !Array.isArray(rawMembers) ||
    !Array.isArray(rawPayments) ||
    !Array.isArray(rawAttendance)
  ) {
    return {
      ok: false,
      error: 'Invalid backup file: expected gym_settings and arrays for plans, members, payments and attendance.'
    };
  }

  if (!isPlainObject(rawSettings) || !isNonEmptyString(rawSettings.gymName)) {
    return { ok: false, error: 'Invalid backup file: gym_settings.gymName must be a non-empty name.' };
  }
  const gymName = rawSettings.gymName.trim();
  if (gymName.length > MAX_GYM_NAME_LENGTH) {
    return { ok: false, error: `Invalid backup file: gym name is longer than ${MAX_GYM_NAME_LENGTH} characters.` };
  }

  const plans = [];
  for (let i = 0; i < rawPlans.length; i += 1) {
    const p = rawPlans[i];
    const price = Number(p && p.price);
    const durationDays = Number(p && p.durationDays);
    if (!isPlainObject(p) || !isNonEmptyString(p.id) || !isNonEmptyString(p.name) || !Number.isFinite(price) || price <= 0 || !Number.isInteger(durationDays) || durationDays <= 0) {
      return { ok: false, error: `Invalid backup file: plan at index ${i} is malformed (needs id, name, price > 0, positive whole durationDays).` };
    }
    plans.push({ id: p.id, name: p.name.trim(), price, durationDays });
  }

  const members = [];
  for (let i = 0; i < rawMembers.length; i += 1) {
    const m = rawMembers[i];
    if (
      !isPlainObject(m) ||
      !isNonEmptyString(m.id) ||
      !isNonEmptyString(m.name) ||
      typeof m.planId !== 'string' ||
      !isValidISODate(m.startDate) ||
      !isValidISODate(m.endDate)
    ) {
      return { ok: false, error: `Invalid backup file: member at index ${i} is malformed (id, name, planId and YYYY-MM-DD start/end dates required).` };
    }
    // Status is deliberately never stored (spec 3.4 & section 5)
    members.push({
      id: m.id,
      name: m.name.trim(),
      phone: m.phone == null ? '' : String(m.phone),
      planId: m.planId,
      startDate: m.startDate,
      endDate: m.endDate
    });
  }

  const payments = [];
  for (let i = 0; i < rawPayments.length; i += 1) {
    const p = rawPayments[i];
    const amount = Number(p && p.amount);
    if (!isPlainObject(p) || !isNonEmptyString(p.id) || typeof p.memberId !== 'string' || typeof p.planId !== 'string' || !Number.isFinite(amount) || amount <= 0 || !isValidISODate(p.date)) {
      return { ok: false, error: `Invalid backup file: payment at index ${i} is malformed (id, memberId, planId, amount > 0 and YYYY-MM-DD date required).` };
    }
    payments.push({ id: p.id, memberId: p.memberId, planId: p.planId, amount, date: p.date });
  }

  const attendance = [];
  for (let i = 0; i < rawAttendance.length; i += 1) {
    const a = rawAttendance[i];
    if (!isPlainObject(a) || !isNonEmptyString(a.id) || typeof a.memberId !== 'string' || !isValidISODate(a.date) || typeof a.time !== 'string' || !TIME_RE.test(a.time.slice(0, 5))) {
      return { ok: false, error: `Invalid backup file: attendance record at index ${i} is malformed (id, memberId, YYYY-MM-DD date and HH:MM time required).` };
    }
    attendance.push({ id: a.id, memberId: a.memberId, date: a.date, time: a.time.slice(0, 5) });
  }

  return {
    ok: true,
    data: {
      settings: { gymName },
      plans,
      members,
      payments,
      attendance
    },
    counts: {
      plans: plans.length,
      members: members.length,
      payments: payments.length,
      attendance: attendance.length
    }
  };
}

export default function SettingsScreen({
  gymName,
  members,
  plans,
  payments,
  attendance,
  onSaveGymName,
  onExportBackup,
  onImportBackup,
  onResetDemo,
  notify
}) {
  const [nameInput, setNameInput] = useState(gymName);
  const [nameError, setNameError] = useState('');

  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  // confirmState: null | { kind: 'import', data, fileName, counts } | { kind: 'reset' }
  const [confirmState, setConfirmState] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    setNameInput(gymName);
    setNameError('');
  }, [gymName]);

  function handleNameSubmit(e) {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) {
      setNameError('Gym name is required. Please enter a name before saving.');
      return;
    }
    if (clean.length > MAX_GYM_NAME_LENGTH) {
      setNameError(`Gym name must be ${MAX_GYM_NAME_LENGTH} characters or fewer.`);
      return;
    }
    setNameError('');
    onSaveGymName(clean);
  }

  function failImport(message) {
    setImportError(message);
    setImportSuccess('');
    notify('Invalid backup file. Your current data was not changed.', 'error');
  }

  async function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    // Clear the input immediately so choosing the same file again re-fires onChange
    e.target.value = '';
    if (!file) return;

    setImportError('');
    setImportSuccess('');

    let text;
    try {
      text = await file.text();
    } catch (err) {
      failImport('Could not read the selected file. Please choose a valid JSON backup file.');
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      failImport('Invalid JSON file. The file could not be parsed — please select an exported backup file.');
      return;
    }

    const result = validateBackupData(parsed);
    if (!result.ok) {
      failImport(result.error);
      return;
    }

    // Valid file -> ask for overwrite confirmation before touching any data
    setConfirmState({
      kind: 'import',
      data: result.data,
      fileName: file.name,
      counts: result.counts
    });
  }

  function handleConfirmAction() {
    if (!confirmState) return;
    const action = confirmState;
    setConfirmState(null);

    if (action.kind === 'import') {
      const ok = onImportBackup(action.data);
      if (ok) {
        setImportError('');
        setNameInput(action.data.settings.gymName);
        setImportSuccess(
          `Imported "${action.fileName}" — ${action.counts.members} members, ${action.counts.plans} plans, ${action.counts.payments} payments and ${action.counts.attendance} check-ins.`
        );
      } else {
        setImportError('Could not save imported data to browser storage. Your previous data was restored unchanged.');
      }
      return;
    }

    if (action.kind === 'reset') {
      const ok = onResetDemo();
      setImportError('');
      setImportSuccess('');
      if (ok) setNameInput('FitZone Gym');
    }
  }

  const dialogProps = (() => {
    if (!confirmState) return {};
    if (confirmState.kind === 'import') {
      const c = confirmState.counts;
      return {
        title: 'Import backup and overwrite current data?',
        message: `File: ${confirmState.fileName}. This will replace ALL current members, plans, payments, attendance and gym name with the backup's data (${c.members} members, ${c.plans} plans, ${c.payments} payments, ${c.attendance} check-ins). Your current data cannot be recovered unless you exported it first.`,
        confirmText: 'Import & Overwrite',
        cancelText: 'Cancel',
        danger: false
      };
    }
    return {
      title: 'Reset to demo data?',
      message: 'All current members, plans, payments, attendance and gym name changes on this device will be cleared and replaced with the demo data (10 demo members, default plans, sample payments and today\u2019s check-ins).',
      confirmText: 'Reset Demo Data',
      cancelText: 'Cancel',
      danger: true
    };
  })();

  return (
    <section className="screen settings-screen" data-screen="settings" aria-labelledby="settings-page-heading">
      <div className="page-head">
        <div>
          <h1 id="settings-page-heading">Settings</h1>
          <p>Manage your gym name, save JSON backups, restore data, or reload demo records.</p>
        </div>
      </div>

      <div className="settings-stack">
        {/* --- Gym Name (Spec 3.9) --- */}
        <div className="card settings-card" id="settings-gym-name-card">
          <div className="settings-card-head">
            <div className="settings-card-icon settings-card-icon--lime"><Icon name="settings" /></div>
            <div>
              <h3>Gym Name</h3>
              <p className="muted-text">Updates the sidebar, top bar, dashboard header and login screen immediately after saving.</p>
            </div>
          </div>

          <form id="gym-name-form" onSubmit={handleNameSubmit} noValidate>
            <div className="settings-name-row">
              <div className="field settings-name-field">
                <label htmlFor="gym-name-input">Gym name</label>
                <input
                  id="gym-name-input"
                  type="text"
                  className={`input ${nameError ? 'input--invalid' : ''}`}
                  placeholder="e.g. FitZone Gym"
                  maxLength={MAX_GYM_NAME_LENGTH + 10}
                  autoComplete="off"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                />
                {nameError ? (
                  <span className="field-error" id="gym-name-error" role="alert">{nameError}</span>
                ) : (
                  <span className="field-hint">Saved in localStorage as <code>gym_settings</code>. Current: <strong>{gymName}</strong></span>
                )}
              </div>
              <div className="settings-name-action">
                <button type="submit" className="btn btn--primary" id="save-gym-name-btn">
                  <Icon name="check" /><span>Save Gym Name</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* --- Export & Import (Spec 3.9) --- */}
        <div className="settings-two-col">
          <div className="card settings-card" id="settings-export-card">
            <div className="settings-card-head">
              <div className="settings-card-icon settings-card-icon--dark"><ActionIcon name="download" /></div>
              <div>
                <h3>Export Backup</h3>
                <p className="muted-text">Download all gym data as a single JSON file on your device.</p>
              </div>
            </div>

            <div className="settings-pills" aria-label="Records included in export">
              <span className="settings-pill">{members.length} members</span>
              <span className="settings-pill">{plans.length} plans</span>
              <span className="settings-pill">{payments.length} payments</span>
              <span className="settings-pill">{attendance.length} check-ins</span>
              <span className="settings-pill settings-pill--accent">Gym name included</span>
            </div>

            <p className="settings-note">Includes <code>gym_settings</code>, <code>gym_plans</code>, <code>gym_members</code>, <code>gym_payments</code> and <code>gym_attendance</code>. Keep a regular copy — browser data can be cleared by the browser.</p>

            <button type="button" className="btn btn--primary btn--block" id="export-backup-btn" onClick={onExportBackup}>
              <ActionIcon name="download" /><span>Export Backup (JSON)</span>
            </button>
          </div>

          <div className="card settings-card" id="settings-import-card">
            <div className="settings-card-head">
              <div className="settings-card-icon settings-card-icon--blue"><ActionIcon name="upload" /></div>
              <div>
                <h3>Import Backup</h3>
                <p className="muted-text">Restore a previously exported JSON backup file.</p>
              </div>
            </div>

            <p className="settings-note">Choose an exported JSON file. We validate it first — invalid files show an error and never change your data. Valid files ask for confirmation before overwriting.</p>

            <input
              ref={fileInputRef}
              type="file"
              id="import-file-input"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            {importError && (
              <div className="alert-inline alert-inline--danger" id="import-error" role="alert">
                <Icon name="alert" />
                <div className="alert-inline-body">
                  <strong>Import failed — data unchanged</strong>
                  <span>{importError}</span>
                </div>
              </div>
            )}

            {importSuccess && (
              <div className="alert-inline alert-inline--success" id="import-success" role="status">
                <Icon name="check" />
                <div className="alert-inline-body">
                  <strong>Backup imported</strong>
                  <span>{importSuccess}</span>
                </div>
              </div>
            )}

            <button type="button" className="btn btn--outline btn--block" id="import-backup-btn" onClick={() => fileInputRef.current?.click()}>
              <ActionIcon name="upload" /><span>Select Backup File to Import</span>
            </button>
          </div>
        </div>

        {/* --- Reset to Demo Data (Spec 3.9) --- */}
        <div className="card settings-card settings-reset-card" id="settings-reset-card">
          <div className="settings-reset-row">
            <div className="settings-card-head" style={{ marginBottom: 0 }}>
              <div className="settings-card-icon settings-card-icon--orange"><ActionIcon name="refresh" /></div>
              <div>
                <h3>Reset to Demo Data</h3>
                <p className="muted-text">Clear all current records and reload the original 10 demo members, default plans (Monthly / Quarterly / Yearly), sample payments and today&rsquo;s check-ins. Requires confirmation.</p>
              </div>
            </div>
            <button type="button" className="btn btn--danger settings-reset-btn" id="reset-demo-btn" onClick={() => setConfirmState({ kind: 'reset' })}>
              <ActionIcon name="refresh" /><span>Reset to Demo Data</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={dialogProps.title || 'Are you sure?'}
        message={dialogProps.message || ''}
        confirmText={dialogProps.confirmText || 'Confirm'}
        cancelText={dialogProps.cancelText || 'Cancel'}
        danger={Boolean(dialogProps.danger)}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </section>
  );
}
