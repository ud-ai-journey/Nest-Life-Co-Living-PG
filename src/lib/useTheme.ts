import { useState } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#161617' : '#F5F5F7');
    try {
      localStorage.setItem('nestlife-theme', next ? 'dark' : 'light');
    } catch {
      // storage can be blocked in embedded browsers
    }
  };

  return { isDark, toggle };
}
