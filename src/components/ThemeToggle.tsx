import { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';

type Theme = 'light' | 'dark';

const THEME_KEY = 'places_app_theme';

const getSystemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const getInitialTheme = (): Theme => {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'light' || saved === 'dark' ? saved : getSystemTheme(); //
};

export const ThemeToggle = () => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {//
      if (!localStorage.getItem(THEME_KEY)) setTheme(getSystemTheme());//
    };//
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
  };

  return (
    <Button
      variant="outline-secondary"
      className="rounded-circle d-flex align-items-center justify-content-center"
      style={{ width: '40px', height: '40px' }}
      onClick={toggle}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      title={theme === 'light' ? 'Dark mode' : 'Light mode'}
    >
      <i className={theme === 'light' ? 'bi bi-moon-fill' : 'bi bi-sun-fill'} />
    </Button>
  );
};