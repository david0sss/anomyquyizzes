import React, { useEffect, useRef, useState } from 'react';
import { BarChart3, Compass, LogIn, LogOut, Moon, Radio, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/I18nContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui';
import { ProfileStatsModal } from '../auth/ProfileStatsModal';
import { LanguageSelector } from './LanguageSelector';

interface HeaderProps {
  onLogoClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onLogoClick }) => {
  const { t, toPath } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { user, profile, openAuthModal, signOut } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick();
    } else {
      navigate(toPath('/quizzes'));
    }
  };

  return (
    <>
      <header className="w-full border-b border-border bg-surface/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={handleLogoClick}
            className="inline-flex items-center gap-2.5 text-start cursor-pointer group focus:outline-none shrink-0"
          >
            <span className="w-9 h-9 rounded-lg brand-amber-gradient text-text-inverse flex items-center justify-center shadow-sm group-hover:brightness-110 transition-all">
              <Compass className="w-5 h-5" strokeWidth={2} />
            </span>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-text-primary">
                {t('appName')}
              </span>
              <span className="hidden md:block text-xs text-text-muted">
                {t('appTagline')}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {/* Join Live Game button */}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(toPath('/live/join'))}
              className="rounded-pill"
            >
              <Radio className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline">{t('live.joinNav')}</span>
            </Button>

            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              title={theme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')}
              aria-label={theme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')}
              className="w-9 h-9 p-0 rounded-pill border border-border bg-surface-muted/70 hover:border-accent-border transition-colors duration-200"
            >
              <span
                key={theme}
                className="inline-flex items-center justify-center animate-hint-pop"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[var(--brand-amber-light)]" />
                ) : (
                  <Moon className="w-4 h-4 text-text-secondary" />
                )}
              </span>
            </Button>

            {/* 14-Language dropdown selector */}
            <LanguageSelector />

            {/* Auth Sign In / Avatar Dropdown */}
            {user && profile ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label={profile.displayName}
                  className="w-9 h-9 rounded-full border border-border-strong overflow-hidden flex items-center justify-center bg-accent-soft-bg text-accent font-bold text-sm hover:border-accent transition-all cursor-pointer active:scale-95"
                >
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{profile.displayName.charAt(0).toUpperCase()}</span>
                  )}
                </button>

                {menuOpen && (
                  <div className="absolute end-0 mt-2 w-52 rounded-xl bg-surface-elevated backdrop-blur-md border border-border-strong shadow-lg py-1.5 z-40 animate-hint-pop">
                    <div className="px-3.5 py-2 border-b border-border text-start">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {profile.displayName}
                      </p>
                      {user.email && (
                        <p className="text-[11px] text-text-muted truncate">{user.email}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setStatsOpen(true);
                      }}
                      className="w-full px-3.5 py-2 text-start text-xs sm:text-sm text-text-primary hover:bg-surface-muted flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <BarChart3 className="w-4 h-4 text-accent" />
                      <span>{t('auth.myStats')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void signOut();
                      }}
                      className="w-full px-3.5 py-2 text-start text-xs sm:text-sm text-danger-text hover:bg-danger-soft flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('auth.signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={openAuthModal}
                className="rounded-pill"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('auth.signIn')}</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <ProfileStatsModal open={statsOpen} onClose={() => setStatsOpen(false)} />
    </>
  );
};
