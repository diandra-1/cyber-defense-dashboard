import React, { useState } from 'react';
import { ShieldCheck, ChevronRight, Activity, Cpu, Server, Lock, AlertTriangle } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';

export default function SystemPosture({ onSay }) {
  const [showPatchDetail, setShowPatchDetail] = useState(false);

  const subsystems = [
    {
      id: 'endpoint',
      icon: <Cpu size={14} />,
      label: 'Endpoint protection',
      detail: '24 / 25 devices verified safe',
      status: 'safe',
      badge: 'Protected'
    },
    {
      id: 'firewall',
      icon: <Lock size={14} />,
      label: 'Gateway firewall',
      detail: 'BGP peering filter active',
      status: 'safe',
      badge: 'Normal'
    },
    {
      id: 'dns',
      icon: <Activity size={14} />,
      label: 'DNS monitoring',
      detail: 'Zero rogue domains observed',
      status: 'safe',
      badge: 'Normal'
    },
    {
      id: 'updates',
      icon: <Server size={14} />,
      label: 'Updates',
      detail: 'Server-Main (Ubuntu 22.04) · CVE-2024-3882',
      status: 'attention',
      badge: '1 patch pending'
    }
  ];

  // SVG circular arc calculation for 94% on 56x56 gauge
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (94 / 100) * circumference;

  return (
    <article className="panel score-panel flex flex-col justify-between h-full">
      <div>
        <header className="panel-heading mb-3">
          <div>
            <h2 className="font-display text-base text-white tracking-tight">Security Posture</h2>
          </div>
        </header>

        {/* Focal Score Box */}
        <div className="posture-gauge-box">
          <div className="posture-score-display">
            <strong>
              94<span> / 100</span>
            </strong>
            <span className="text-[11.5px] text-slate-400 mt-1.5 block font-mono">
              38 of 39 checks passed
            </span>
          </div>

          <div className="instrument-gauge">
            <svg className="gauge-ring-svg" width="56" height="56" viewBox="0 0 56 56">
              <circle
                className="gauge-bg"
                cx="28"
                cy="28"
                r={radius}
              />
              <circle
                className="gauge-fill"
                cx="28"
                cy="28"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sky-400 pointer-events-none">
              <ShieldCheck size={18} />
            </span>
          </div>
        </div>

        {/* 4 Aligned Subsystem Rows */}
        <div className="health-list">
          {subsystems.map(sub => {
            const isUpdates = sub.id === 'updates';
            return (
              <div key={sub.id} className="flex flex-col">
                <button
                  type="button"
                  className="health-item text-left group w-full"
                  onClick={() => {
                    audioEngine.tick(0.04);
                    if (isUpdates) {
                      setShowPatchDetail(prev => !prev);
                    } else {
                      onSay?.(`${sub.label}: ${sub.detail} (${sub.badge}).`);
                    }
                  }}
                >
                  <span className="min-w-0 flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-slate-300 flex-shrink-0 group-hover:bg-white/[0.1] transition-colors">
                      {sub.icon}
                    </span>
                    <span className="font-medium text-slate-100 text-xs truncate">
                      {sub.label}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border ${
                      sub.status === 'safe'
                        ? 'bg-white/[0.05] text-slate-300 border-white/[0.09]'
                        : 'bg-red-500/12 text-red-300 border-red-500/30'
                    }`}>
                      {sub.badge}
                    </span>
                    <ChevronRight
                      size={13}
                      className={`text-slate-500 group-hover:text-slate-300 transition-transform ${
                        isUpdates && showPatchDetail ? 'rotate-90 text-slate-300' : ''
                      }`}
                    />
                  </div>
                </button>

                {isUpdates && showPatchDetail && (
                  <div className="mt-1.5 p-2.5 rounded-lg bg-white/[0.03] border border-red-500/25 flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle size={13} className="text-red-400 flex-shrink-0" />
                      <span className="text-slate-300 font-mono truncate">{sub.detail}</span>
                    </div>
                    <button
                      type="button"
                      className="text-sky-400 font-medium hover:underline flex-shrink-0"
                      onClick={() => {
                        audioEngine.switchClick(0.08);
                        onSay?.('Kernel security patch queued for Server-Main.');
                      }}
                    >
                      Queue patch
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
