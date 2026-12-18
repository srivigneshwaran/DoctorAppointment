import { Stethoscope, HeartPulse, Activity, Plus } from 'lucide-react';

export default function MedicalBackground() {
  return (
    <div className="medical-bg-layer" aria-hidden="true">
      {/* Subtle repeating clinical motif pattern (stethoscope, heartbeat, medical cross) */}
      <svg className="medical-bg-pattern" width="100%" height="100%">
        <defs>
          <pattern
            id="medicare-motif-tile"
            width="240"
            height="240"
            patternUnits="userSpaceOnUse"
          >
            {/* Medical Cross */}
            <path
              d="M44 28h12v14h14v12H56v14H44V54H30V42h14V28z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Heartbeat / ECG Pulse */}
            <path
              d="M125 56h22l8-18 10 34 10-26 7 10h24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Stethoscope */}
            <path
              d="M52 140v22a18 18 0 0 0 36 0v-22M46 140h12M82 140h12M70 180v16a14 14 0 0 0 28 0v-8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="98"
              cy="182"
              r="6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            {/* Heart with pulse */}
            <path
              d="M180 164c-8-10-24-8-26 6-2 14 26 30 26 30s28-16 26-30c-2-14-18-16-26-6z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M164 176h8l4-8 6 14 5-10 4 4h7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#medicare-motif-tile)" />
      </svg>

      {/* Large soft corner watermarks */}
      <div className="medical-watermark wm-top-left">
        <Stethoscope size={220} strokeWidth={1.1} />
      </div>
      <div className="medical-watermark wm-bottom-right">
        <HeartPulse size={240} strokeWidth={1.1} />
      </div>
      <div className="medical-watermark wm-mid-right">
        <Activity size={160} strokeWidth={1.1} />
      </div>
      <div className="medical-watermark wm-bottom-left">
        <Plus size={140} strokeWidth={1.2} />
      </div>
    </div>
  );
}
