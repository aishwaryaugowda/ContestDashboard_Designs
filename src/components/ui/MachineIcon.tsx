import React from 'react';
import { MachineStatus, MachineType } from '../../types';
import { STATUS_META } from '../../utils/status';

interface MachineIconProps {
  type: MachineType;
  status: MachineStatus;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 44,
  md: 56,
  lg: 72,
  xl: 96,
};

export const MachineIcon: React.FC<MachineIconProps> = ({
  type,
  status,
  size = 'md',
  className = '',
}) => {
  const px = SIZE_MAP[size];
  const meta = STATUS_META[status];

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl border bg-[var(--surface-subtle)] ${className}`}
      style={{
        width: px,
        height: px,
        borderColor: meta.ringColor,
        boxShadow: `0 0 18px -4px ${meta.ringColor}, inset 0 0 10px -4px ${meta.ringColor}`,
      }}
      aria-label={`${type} machine (${meta.label})`}
    >
      <svg
        viewBox="0 0 64 64"
        width={px * 0.78}
        height={px * 0.78}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Isometric Base Plinth */}
        <path
          d="M10 46L32 56L54 46L32 36L10 46Z"
          fill="var(--brand)"
          fillOpacity="0.22"
          stroke="var(--text-secondary)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M10 46V51L32 61L54 51V46"
          stroke="var(--text-muted)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {type === 'milling' && (
          <g>
            {/* 5-Axis CNC Milling Enclosure & Vertical Spindle */}
            <path
              d="M14 44V20L32 12L50 20V44L32 52L14 44Z"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M18 24L32 18L46 24V39L32 45L18 39V24Z"
              fill="var(--brand)"
              fillOpacity="0.16"
              stroke={meta.color}
              strokeWidth="1.3"
            />
            {/* Spindle Head & Cutter */}
            <rect x="29" y="20" width="6" height="10" rx="1" fill="var(--text-primary)" />
            <path d="M31 30H33L32 37L31 30Z" fill={meta.color} />
            {/* Rotary Table */}
            <ellipse cx="32" cy="40" rx="8" ry="3" fill="var(--text-secondary)" fillOpacity="0.45" stroke="var(--text-primary)" strokeWidth="1.2" />
            {/* HMI Side Panel */}
            <rect x="40" y="26" width="5" height="8" rx="1" fill="#0ea5e9" fillOpacity="0.8" />
          </g>
        )}

        {type === 'grinding' && (
          <g>
            {/* Precision Worm Grinding Machine with Grinding Wheel & Tailstock */}
            <path
              d="M13 43V27L32 19L51 27V43L32 51L13 43Z"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Grinding Wheel Hood */}
            <circle cx="28" cy="27" r="9" fill="var(--brand)" fillOpacity="0.24" stroke="var(--text-primary)" strokeWidth="1.6" />
            <circle cx="28" cy="27" r="4.5" fill={meta.color} fillOpacity="0.85" />
            {/* Worm Shaft Workpiece */}
            <path d="M21 38L44 33" stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
            <path d="M25 37L40 34" stroke={meta.color} strokeWidth="1.4" strokeDasharray="2 2" />
            {/* Control Console */}
            <rect x="41" y="20" width="8" height="11" rx="1.5" fill="var(--surface-elevated)" stroke="var(--text-primary)" strokeWidth="1.3" />
            <rect x="43" y="22" width="4" height="4" fill="#14b8a6" />
          </g>
        )}

        {type === 'induction' && (
          <g>
            {/* High-Frequency Induction Hardening Tower + Copper Coil */}
            <path
              d="M16 44V16L29 11L40 16V44L29 49L16 44Z"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Transformer Cabinet */}
            <rect x="20" y="19" width="12" height="16" rx="1.5" fill="var(--brand)" fillOpacity="0.22" stroke="var(--text-secondary)" strokeWidth="1.2" />
            {/* Copper Induction Coils */}
            <ellipse cx="43" cy="27" rx="6" ry="2.5" stroke="#f59e0b" strokeWidth="2.2" />
            <ellipse cx="43" cy="31" rx="6" ry="2.5" stroke="#f59e0b" strokeWidth="2.2" />
            <ellipse cx="43" cy="35" rx="6" ry="2.5" stroke="#ef4444" strokeWidth="2.2" />
            {/* Glowing Shaft */}
            <line x1="43" y1="20" x2="43" y2="43" stroke={meta.color} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {type === 'washing' && (
          <g>
            {/* Multi-Stage Ultrasonic Parts Washer Tunnel */}
            <path
              d="M12 43V25L32 16L52 25V43L32 52L12 43Z"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Conveyor Tank & Viewport */}
            <path
              d="M18 28L32 22L46 28V38L32 44L18 38V28Z"
              fill="#0ea5e9"
              fillOpacity="0.2"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            {/* Ultrasonic Spray Waves */}
            <path d="M24 33C26 30 29 30 31 33C33 36 36 36 38 33" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="27" cy="28" r="1.5" fill={meta.color} />
            <circle cx="37" cy="28" r="1.5" fill={meta.color} />
            {/* Exhaust Stack */}
            <rect x="29" y="10" width="6" height="8" rx="1" fill="var(--text-secondary)" />
          </g>
        )}

        {type === 'crack' && (
          <g>
            {/* Automated MPI / Eddy-Current Crack Testing Bench */}
            <path
              d="M13 44V26L32 18L51 26V44L32 52L13 44Z"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* UV Inspection Hood */}
            <path
              d="M19 26L32 13L45 26H19Z"
              fill="#6366f1"
              fillOpacity="0.25"
              stroke="#818cf8"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Eddy Sensor Probe + Waveform */}
            <line x1="32" y1="26" x2="32" y2="35" stroke={meta.color} strokeWidth="2.2" />
            <path d="M21 40H27L30 36L33 43L36 38L43 40" stroke="#22d3ee" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {type === 'moulding' && (
          <g>
            {/* Hydraulic Injection Moulding Press */}
            <path
              d="M12 44V28L32 20L52 28V44L32 52L12 44Z"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Clamping Platens & Tie Bars */}
            <rect x="19" y="27" width="5" height="14" rx="1" fill="var(--text-primary)" />
            <rect x="33" y="27" width="5" height="14" rx="1" fill="var(--text-primary)" />
            <line x1="17" y1="30" x2="45" y2="30" stroke={meta.color} strokeWidth="1.6" />
            <line x1="17" y1="38" x2="45" y2="38" stroke={meta.color} strokeWidth="1.6" />
            {/* Resin Hopper */}
            <path d="M40 14H50L47 26H43L40 14Z" fill="var(--brand)" fillOpacity="0.45" stroke="var(--text-primary)" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        )}
      </svg>

      {/* Corner Status Dot */}
      <span
        className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[var(--bg-base)]"
        style={{ backgroundColor: meta.color }}
        title={meta.label}
      >
        {status === 'downtime' && (
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-80"
            style={{ backgroundColor: meta.color }}
          />
        )}
      </span>
    </div>
  );
};
