import { URGENCY_COLORS } from '../../utils/recurrence';

// Circular countdown gauge, like a fuel gauge, used everywhere a trackable
// item needs a visual due-status: maintenance items, vehicle service,
// subscriptions, bills. progress = 0..1 (elapsed fraction of cycle).
export default function GaugeRing({
  progress = 0,
  status = 'scheduled',
  size = 56,
  strokeWidth = 4,
  children,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(progress, 0), 1);
  const offset = circumference * (1 - clamped);
  const color = URGENCY_COLORS[status] || URGENCY_COLORS.scheduled;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1F2937"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
