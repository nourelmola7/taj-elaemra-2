'use client';

import React from 'react';

interface CounterProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function Counter({ label, value, onChange, min = 0, max = 999 }: CounterProps) {
  const decrement = () => {
    if (value > min) onChange(value - 1);
  };

  const increment = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <div className="counter-container">
      <div className="counter-label">{label}</div>
      <div className="counter">
        <button
          type="button"
          className="counter-btn counter-btn-minus"
          onClick={decrement}
          disabled={value <= min}
          aria-label="تقليل"
        >
          −
        </button>
        <span className="counter-value">{value}</span>
        <button
          type="button"
          className="counter-btn counter-btn-plus"
          onClick={increment}
          disabled={value >= max}
          aria-label="زيادة"
        >
          +
        </button>
      </div>
    </div>
  );
}
