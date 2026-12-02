import React, { useMemo } from 'react';
import { AlertCircle, ArrowRight, ChevronRight, Plus, ShieldCheck } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';

const SEVERITY_RANK = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export default function AlertPanel({
  alerts = [],
  allAlerts = [],
  filter = 'All',
  setFilter,
  onSelectAlert,
  onSimulate,
  onViewAll,
}) {
  const severities = ['All', 'Critical', 'High', 'Medium'];

  const prioritizedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => {
      const rankA = SEVERITY_RANK[a.severity?.toLowerCase()] ?? 9;
      const rankB = SEVERITY_RANK[b.severity?.toLowerCase()] ?? 9;
      return rankA - rankB;
    });
  }, [alerts]);

  const visibleAlerts = prioritizedAlerts.slice(0, 3);

  return (
    <article className="panel alert-panel flex flex-col justify-between h-full">
      <div>
        <header className="panel-heading mb-3">
          <div>
            <h2 className="font-display text-base text-white tracking-tight">Priority Alerts</h2>
          </div>
          <button
            type="button"
            className="quiet-link text-sky-400 hover:text-sky-300 text-xs py-0"
            onClick={() => {
              audioEngine.sonarPing(0.08);
              onSimulate?.();
            }}
          >
            Add signal <Plus size={13} />
          </button>
        </header>

        {/* Severity Filter Pills */}
        <div className="filters flex-wrap">
          {severities.map(sev => {
            const count = sev === 'All'
              ? allAlerts.length
              : allAlerts.filter(a => a.severity.toLowerCase() === sev.toLowerCase()).length;
            return (
              <button
                key={sev}
                type="button"
                className={filter === sev ? 'selected' : ''}
                onClick={() => {
                  audioEngine.tick(0.03);
                  setFilter(sev);
                }}
              >
                {sev}
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        {/* Top 3 Prioritized Alerts */}
        <div className="alert-list">
          {visibleAlerts.length > 0 ? (
            visibleAlerts.map(alert => {
              const sevClass = alert.severity.toLowerCase();
              return (
                <button
                  key={alert.id}
                  type="button"
                  className="alert group w-full items-center"
                  onClick={() => {
                    audioEngine.tick(0.04);
                    onSelectAlert(alert);
                  }}
                >
                  <div className={`severity-icon ${sevClass}`}>
                    <AlertCircle size={15} />
                  </div>

                  <div className="alert-copy">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`severity ${sevClass}`}>
                        {alert.severity}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        · {alert.time}
                      </span>
                    </div>
                    <b className="text-[13px] text-slate-100 group-hover:text-white transition-colors">
                      {alert.title}
                    </b>
                  </div>

                  <ChevronRight size={15} className="text-slate-500 group-hover:text-slate-200 transition-colors flex-shrink-0" />
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center border border-dashed border-white/[0.1] bg-white/[0.02] rounded-xl">
              <ShieldCheck size={28} className="mx-auto text-sky-400 mb-2" />
              <b className="text-sm font-semibold text-slate-200 block">No active alerts match this filter</b>
              <p className="text-xs text-slate-400 mt-1">Try another severity or inject a test signal.</p>
              <button
                type="button"
                className="secondary-btn text-xs mx-auto mt-3"
                onClick={() => {
                  audioEngine.sonarPing(0.08);
                  onSimulate?.();
                }}
              >
                Simulate Test Event
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Link */}
      <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between">
        <span className="text-[11px] font-mono text-slate-400">
          Showing {visibleAlerts.length} of {prioritizedAlerts.length} active
        </span>
        {onViewAll && (
          <button
            type="button"
            className="quiet-link text-sky-400 hover:text-sky-300 text-xs py-0"
            onClick={() => {
              audioEngine.tick(0.04);
              onViewAll();
            }}
          >
            View all <ArrowRight size={13} />
          </button>
        )}
      </div>
    </article>
  );
}
