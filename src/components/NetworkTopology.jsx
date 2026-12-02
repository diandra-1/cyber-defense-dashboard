import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { loadTopology, saveTopology } from '../services/securityStore';
import { audioEngine } from '../lib/audioEngine';

function NodeGlyph({ id }) {
  return (
    <svg
      className="topology-node-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {id === 'net' && (
        <path d="M6.5 18H18a4 4 0 0 0 .4-8 6 6 0 0 0-11.6-1.5A4.8 4.8 0 0 0 6.5 18Z" />
      )}
      {id === 'gw' && (
        <>
          <path d="M12 21s7-3.5 7-9V5l-7-3-7 3v7c0 5.5 7 9 7 9Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {id === 'srv1' && (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M10 7h4m-4 3h4m-4 7h.01" />
        </>
      )}
      {(id === 'pc1' || id === 'mac1') && (
        <>
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M12 17v4m-4 0h8" />
        </>
      )}
      {id === 'lap1' && (
        <path d="M5 16V6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v10m-14 0-2 3h18l-2-3H5Z" />
      )}
    </svg>
  );
}

export default function NetworkTopology({ onSay, isolatedState, setIsolatedState }) {
  const saved = loadTopology();
  const [focus, setFocus] = useState('Server-Main');
  const [internalIsolated, setInternalIsolated] = useState(saved.isolated);
  const [refreshing, setRefreshing] = useState(false);

  const isolated = isolatedState !== undefined ? isolatedState : internalIsolated;
  const setIsolated = (val) => {
    if (setIsolatedState) {
      setIsolatedState(val);
    }
    setInternalIsolated(val);
  };

  const nodes = useMemo(() => [
    {
      id: 'net',
      name: 'Internet',
      ip: '0.0.0.0/0',
      tone: 'external',
      statusText: 'External network',
      desc: 'Public WAN ingress inspected by edge ACLs.'
    },
    {
      id: 'gw',
      name: 'Edge Gateway',
      ip: '10.0.0.1',
      tone: 'gateway',
      statusText: 'Protected gateway',
      desc: 'Primary perimeter gateway. Stateful inspection active.'
    },
    {
      id: 'srv1',
      name: 'Server-Main',
      ip: '192.168.1.5',
      tone: isolated ? 'isolated' : 'risk',
      statusText: isolated ? 'Isolated' : 'Suspicious egress',
      desc: isolated
        ? 'Outbound route severed via ACL. Host cannot reach WAN.'
        : 'Suspicious outbound traffic detected to 185.220.101.42.'
    },
    {
      id: 'pc1',
      name: 'Desktop-PC',
      ip: '192.168.1.10',
      tone: 'safe',
      statusText: 'Protected',
      desc: 'Engineering workstation. EDR reporting zero anomalies.'
    },
    {
      id: 'lap1',
      name: 'Laptop-John',
      ip: '192.168.1.15',
      tone: 'safe',
      statusText: 'Protected',
      desc: 'Mobile endpoint on enterprise Wi-Fi. Traffic normal.'
    },
    {
      id: 'mac1',
      name: 'Finance-Mac',
      ip: '192.168.1.42',
      tone: 'safe',
      statusText: 'Protected',
      desc: 'Encrypted segment. Access granted via zero-trust policy.'
    }
  ], [isolated]);

  const internetNode = nodes[0];
  const gatewayNode = nodes[1];
  const endpoints = nodes.slice(2);

  const activeNode = nodes.find(n => n.name === focus) || nodes[2];
  const isServer = activeNode.name === 'Server-Main';
  const needsAction = isServer && !isolated;

  const toggleContainment = () => {
    const next = !isolated;
    audioEngine.switchClick(0.1);
    setIsolated(next);
    saveTopology({ isolated: next });
    onSay?.(next
      ? 'Server-Main isolated. Outbound gateway route severed.'
      : 'Server-Main restored. Normal network policy re-applied.'
    );
  };

  const handleRefresh = () => {
    if (refreshing) return;
    audioEngine.sonarPing(0.08);
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onSay?.('Topology verified: 6 nodes and 5 routes checked.');
    }, 600);
  };

  const renderEndpointButton = (node) => {
    const isSelected = focus === node.name;
    const isSrv = node.id === 'srv1';
    return (
      <button
        key={node.id}
        type="button"
        aria-pressed={isSelected}
        className={`topology-text-node ${
          isSrv ? (isolated ? 'isolated' : 'risk') : ''
        }`}
        onClick={() => {
          audioEngine.tick(0.04);
          setFocus(node.name);
        }}
      >
        <span className="flex items-center gap-2 min-w-0">
          <NodeGlyph id={node.id} />
          <span className="truncate">{node.name}</span>
        </span>
        {isSrv && !isolated && (
          <span className="topology-node-mark" aria-label="Suspicious">!</span>
        )}
        {isSrv && isolated && (
          <span className="topology-node-mark isolated">Isolated</span>
        )}
      </button>
    );
  };

  return (
    <article className="panel topology-card flex flex-col justify-between h-full">
      <div>
        <header className="panel-heading mb-3">
          <div>
            <h2 className="font-display text-base text-white tracking-tight">Network Topology</h2>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-mono text-slate-400">4 endpoints</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-slate-400 hover:text-white transition-all"
              title="Refresh Topology"
              aria-label="Refresh Topology"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin text-sky-400' : ''} />
            </button>
          </div>
        </header>

        {/* Desktop Minimal Right-Angle Topology */}
        <div className="topology-canvas hidden sm:block">
          <div className="topology-diagram">
            <button
              type="button"
              aria-pressed={focus === internetNode.name}
              className="topology-text-node"
              onClick={() => {
                audioEngine.tick(0.04);
                setFocus(internetNode.name);
              }}
            >
              <span className="flex items-center gap-2">
                <NodeGlyph id={internetNode.id} />
                <span>{internetNode.name}</span>
              </span>
            </button>

            <div className="topology-link" aria-hidden="true" />

            <button
              type="button"
              aria-pressed={focus === gatewayNode.name}
              className="topology-gateway-node"
              onClick={() => {
                audioEngine.tick(0.04);
                setFocus(gatewayNode.name);
              }}
            >
              <NodeGlyph id={gatewayNode.id} />
              <span>{gatewayNode.name}</span>
            </button>

            {/* Right-angle bus aligned with 4 equal 40px rows (gap 8px => 184px total; centers 20, 68, 116, 164) */}
            <div className="topology-routes-wrap" aria-hidden="true">
              <svg className="topology-routes" viewBox="0 0 100 184" preserveAspectRatio="none">
                <path d="M 0 92 H 42 M 42 68 V 164 M 42 68 H 100 M 42 116 H 100 M 42 164 H 100" />
                <path
                  d="M 42 68 V 20 H 100"
                  className={isolated ? 'risk-path isolated' : 'risk-path'}
                />
                <circle cx="42" cy="92" r="2.2" />
              </svg>
              {isolated && (
                <span className="topology-isolated-badge">Isolated</span>
              )}
            </div>

            <div className="topology-endpoints">
              {endpoints.map(renderEndpointButton)}
            </div>
          </div>
        </div>

        {/* Mobile Indented Tree View */}
        <div className="topology-tree sm:hidden">
          <button
            type="button"
            aria-pressed={focus === internetNode.name}
            className="topology-text-node"
            onClick={() => {
              audioEngine.tick(0.04);
              setFocus(internetNode.name);
            }}
          >
            <span className="flex items-center gap-2">
              <NodeGlyph id={internetNode.id} />
              <span>{internetNode.name}</span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed={focus === gatewayNode.name}
            className="topology-gateway-node w-full justify-start"
            onClick={() => {
              audioEngine.tick(0.04);
              setFocus(gatewayNode.name);
            }}
          >
            <NodeGlyph id={gatewayNode.id} />
            <span>{gatewayNode.name}</span>
          </button>

          <div className="topology-tree-children">
            {endpoints.map(renderEndpointButton)}
          </div>
        </div>
      </div>

      <div>
        {/* Node Inspector & Quarantine Action */}
        <section className={`topology-inspector ${needsAction ? 'attention' : ''}`}>
          <div className="inspector-icon">
            {needsAction ? (
              <ShieldAlert size={17} />
            ) : isolated && isServer ? (
              <Lock size={17} />
            ) : (
              <CheckCircle2 size={17} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <b className="text-white">{activeNode.name}</b>
              <span className="font-mono text-[11px] text-slate-400">{activeNode.ip}</span>
              <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${
                needsAction
                  ? 'bg-red-500/15 text-red-300 border-red-500/30'
                  : isolated && isServer
                    ? 'bg-white/[0.08] text-slate-300 border-white/[0.14]'
                    : 'bg-sky-500/10 text-sky-300 border-sky-500/20'
              }`}>
                {activeNode.statusText}
              </span>
            </div>
            <small className="text-xs text-slate-400 mt-0.5 block">
              {activeNode.desc}
            </small>
          </div>

          {isServer && (
            <button
              type="button"
              className={isolated ? 'restore-device' : 'isolate-device'}
              onClick={toggleContainment}
            >
              {isolated ? 'Restore host' : 'Isolate host'}
            </button>
          )}
        </section>

        {/* Footer Summary */}
        <div className="topology-summary">
          <span>
            <i className="safe" />
            {isolated ? '4 nominal endpoints' : '5 nominal endpoints'}
          </span>
          <span>
            <i className={isolated ? 'safe' : 'risk'} />
            {isolated ? '1 isolated endpoint' : '1 attention required'}
          </span>
        </div>
      </div>
    </article>
  );
}
