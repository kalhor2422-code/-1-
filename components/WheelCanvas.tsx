import React from 'react';
import { CATEGORIES } from '../constants';
import { WheelScores, CategoryKey } from '../types';

interface WheelCanvasProps {
  scores: WheelScores;
  onSliceClick: (key: CategoryKey) => void;
  size?: number;
  readOnly?: boolean;
}

const WheelCanvas: React.FC<WheelCanvasProps> = ({ scores, onSliceClick, size = 300, readOnly = false }) => {
  const center = size / 2;
  const radius = size / 2 - 10;
  
  // 6 slices, 60 degrees each
  const sliceAngle = 60;

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    const d = [
      "M", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "L", x, y,
      "L", start.x, start.y
    ].join(" ");
    return d;
  };

  return (
    <div className="relative flex justify-center items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {CATEGORIES.map((cat, index) => {
          const startAngle = index * sliceAngle;
          const endAngle = startAngle + sliceAngle;
          
          // Calculate filled amount based on score (1-10)
          const score = scores[cat.key];
          const fillRadius = (radius / 10) * score;

          return (
            <g key={cat.key} onClick={() => !readOnly && onSliceClick(cat.key)} className={readOnly ? '' : 'cursor-pointer hover:opacity-90 transition-opacity'}>
              {/* Background Slice (Full 10/10 capacity outline) */}
              <path 
                d={describeArc(center, center, radius, startAngle, endAngle)} 
                fill="#f3f4f6" 
                stroke="#d1d5db" 
                strokeWidth="1"
              />
              
              {/* Foreground Slice (Actual Score) */}
              <path 
                d={describeArc(center, center, fillRadius, startAngle, endAngle)} 
                fill={cat.color}
                stroke="white"
                strokeWidth="1"
              />

              {/* Label */}
              <text
                x={polarToCartesian(center, center, radius * 0.7, startAngle + 30).x}
                y={polarToCartesian(center, center, radius * 0.7, startAngle + 30).y}
                textAnchor="middle"
                alignmentBaseline="middle"
                fill="#333"
                fontSize="12"
                fontWeight="bold"
                className="select-none pointer-events-none"
                style={{ textShadow: '0px 0px 3px rgba(255,255,255,0.8)' }}
              >
                {cat.label} ({score})
              </text>
            </g>
          );
        })}
        {/* Center hub */}
        <circle cx={center} cy={center} r={15} fill="white" stroke="#e5e7eb" strokeWidth="2" />
      </svg>
    </div>
  );
};

export default WheelCanvas;