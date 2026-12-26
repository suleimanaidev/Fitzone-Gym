'use client';

import { formatPKR } from '@/lib/storage';
import { Icon } from './Icons';

/**
 * Plans screen (Spec 2 screen 5 & Spec 3.5)
 * Renders modern pricing cards for the plans stored in gym_plans
 * (Monthly / Quarterly / Yearly by default) with an Edit button per plan.
 */
export default function PlansScreen({ plans, members, onEditClick }) {
  return (
    <section className="screen" data-screen="plans" aria-labelledby="plans-page-heading">
      <div className="page-head">
        <div>
          <h1 id="plans-page-heading">Membership Plans</h1>
          <p>Set plan pricing and duration for new memberships and renewals.</p>
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="card">
          <div className="empty-wrap">
            <div className="placeholder-icon placeholder-icon--purple">
              <Icon name="plans" />
            </div>
            <h3 className="empty-title">No plans available</h3>
            <p className="empty-sub">Membership plans could not be found in browser storage.</p>
          </div>
        </div>
      ) : (
        <div className="plans-grid" id="plans-grid">
          {plans.map((plan, index) => {
            const memberCount = members.filter((m) => m.planId === plan.id).length;
            const accentVariant = ['purple', 'lime', 'dark'][index % 3];
            return (
              <article
                key={plan.id}
                className={`plan-card ${index === 1 ? 'plan-card--highlight' : ''}`}
                data-plan-id={plan.id}
                id={`plan-card-${plan.id}`}
              >
                <div className="plan-card-top">
                  <div className={`plan-icon plan-icon--${accentVariant}`}>
                    <Icon name="plans" />
                  </div>
                  <span className="plan-duration-pill">{plan.durationDays} days</span>
                </div>

                <h2 className="plan-name">{plan.name}</h2>
                <div className="plan-price-row">
                  <span className="plan-price" data-testid="plan-price">{formatPKR(plan.price)}</span>
                  <span className="plan-price-unit">/ membership</span>
                </div>

                <ul className="plan-meta-list">
                  <li>
                    <Icon name="clock" />
                    <span>Duration: <strong>{plan.durationDays} days</strong></span>
                  </li>
                  <li>
                    <Icon name="users" />
                    <span><strong>{memberCount}</strong> {memberCount === 1 ? 'member' : 'members'} on this plan</span>
                  </li>
                  <li>
                    <Icon name="check" />
                    <span>Used for new joins &amp; renewals</span>
                  </li>
                </ul>

                <button
                  type="button"
                  className={`btn ${index === 1 ? 'btn--primary' : 'btn--outline'} btn--block edit-plan-btn`}
                  data-edit-plan={plan.id}
                  onClick={() => onEditClick(plan)}
                >
                  <Icon name="edit" />
                  Edit Plan
                </button>
              </article>
            );
          })}
        </div>
      )}

      <div className="plans-note">
        <Icon name="info" />
        <p>
          Editing a plan only affects <strong>new members and future renewals</strong>. Existing members&rsquo; end dates never change automatically.
        </p>
      </div>
    </section>
  );
}
