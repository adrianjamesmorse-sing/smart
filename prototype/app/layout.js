import './globals.css';
import React from 'react';
export const metadata = { title: 'SMART | Contract Review', description: 'SMART contract review prototype.', robots: { index: false, follow: false } };
// The encrypted pack must be served at /assets/vault.js (copy prototype/assets/vault.js into public/assets/ for `next dev`).
export default function RootLayout({ children }) { return React.createElement('html', {lang:'en-GB'}, React.createElement('head', null, React.createElement('script', {src:'/assets/vault.js'})), React.createElement('body', null, children)); }
