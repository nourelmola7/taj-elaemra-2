'use client';

import React from 'react';

export function Loading() {
  return (
    <div className="loading-overlay">
      <div className="spinner"></div>
    </div>
  );
}

export function LoadingInline() {
  return (
    <div className="flex justify-center items-center" style={{ padding: '2rem' }}>
      <div className="spinner"></div>
    </div>
  );
}
