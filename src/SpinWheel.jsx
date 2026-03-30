import { useState, useRef } from 'react';
import './SpinWheel.css';

const SEGMENTS = [
  { label: '50% BONUS', color: '#a8c8e8' },
  { label: 'NO WIN', color: '#2a5daa' },
  { label: '150% BONUS', color: '#a8c8e8' },
  { label: 'BONUS 25%', color: '#2a5daa' },
  { label: 'TRY AGAIN', color: '#a8c8e8' },
  { label: '50% BONUS', color: '#2a5daa' },
];

const SEGMENT_ANGLE = 360 / SEGMENTS.length;

export default function SpinWheel() {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef(null);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);

    // Pick a random winning segment
    const winIndex = Math.floor(Math.random() * SEGMENTS.length);

    // Calculate rotation: multiple full turns + land on the winning segment
    // The pointer is at the top (12 o'clock). Segments are drawn clockwise from 12 o'clock.
    // To land segment `winIndex` under the pointer, we rotate so that segment's center aligns with top.
    const segmentCenter = winIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    const fullSpins = 360 * (5 + Math.floor(Math.random() * 3)); // 5-7 full rotations
    const finalRotation = rotation + fullSpins + (360 - segmentCenter);

    setRotation(finalRotation);

    // After spin animation completes (~2.5s), show result
    setTimeout(() => {
      setSpinning(false);
      setResult(SEGMENTS[winIndex].label);
    }, 2800);
  };

  return (
    <div className="spin-wheel-page">
      <div className="spin-header">
        <h1>SIGN UP BONUS</h1>
        <p>Spin the wheel and win up to <span className="highlight">150% BONUS!</span></p>
      </div>

      <div className="wheel-container">
        {/* Pointer / indicator at top */}
        <div className="wheel-pointer" />

        {/* Outer ring with dots */}
        <div className="wheel-border">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="border-dot"
              style={{ transform: `rotate(${i * 15}deg) translateY(-50%)` }}
            />
          ))}
        </div>

        {/* The wheel */}
        <svg
          ref={wheelRef}
          className="wheel"
          viewBox="0 0 300 300"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {SEGMENTS.map((seg, i) => {
            const startAngle = i * SEGMENT_ANGLE - 90; // -90 so first segment starts at top
            const endAngle = startAngle + SEGMENT_ANGLE;
            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;
            const cx = 150, cy = 150, r = 140;
            const x1 = cx + r * Math.cos(startRad);
            const y1 = cy + r * Math.sin(startRad);
            const x2 = cx + r * Math.cos(endRad);
            const y2 = cy + r * Math.sin(endRad);
            const largeArc = SEGMENT_ANGLE > 180 ? 1 : 0;

            // Text position at mid-angle, 60% radius
            const midAngle = ((startAngle + endAngle) / 2 * Math.PI) / 180;
            const textR = r * 0.65;
            const tx = cx + textR * Math.cos(midAngle);
            const ty = cy + textR * Math.sin(midAngle);
            const textRotation = (startAngle + endAngle) / 2;

            return (
              <g key={i}>
                <path
                  d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`}
                  fill={seg.color}
                  stroke="#1a3f7a"
                  strokeWidth="0.5"
                />
                <text
                  x={tx}
                  y={ty}
                  fill="#fff"
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${textRotation}, ${tx}, ${ty})`}
                >
                  {seg.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Center SPIN button */}
        <button className="spin-button" onClick={spin} disabled={spinning}>
          {spinning ? '...' : 'SPIN'}
        </button>
      </div>

      {/* Result popup */}
      {result && (
        <div className="result-overlay" onClick={() => setResult(null)}>
          <div className="result-card" onClick={(e) => e.stopPropagation()}>
            <h2>{result === 'NO WIN' || result === 'TRY AGAIN' ? 'Better luck next time!' : 'Congratulations!'}</h2>
            <p className="result-value">{result}</p>
            <button className="claim-btn" onClick={() => setResult(null)}>
              {result === 'NO WIN' || result === 'TRY AGAIN' ? 'Try Again' : 'Claim Bonus'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
