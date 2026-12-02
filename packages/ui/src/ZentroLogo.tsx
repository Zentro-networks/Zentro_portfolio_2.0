import React from 'react';

export type OfficialLogoVariant =
  | 'logo_1' // Dark-bg horizontal wordmark
  | 'logo_2' // Dark-bg rounded-square Z emblem (icons, collapsed sidebar)
  | 'logo_3' // Light-bg monochrome black horizontal wordmark
  | 'logo_4' // Dark-bg cyan pill-framed wordmark
  | 'logo_5'; // Dark-bg stacked metallic Z emblem + wordmark

export type LogoPlacement =
  | 'desktop-nav'
  | 'tablet-nav'
  | 'mobile-nav'
  | 'hero'
  | 'footer'
  | 'admin-login'
  | 'admin-sidebar'
  | 'admin-sidebar-collapsed'
  | 'loading'
  | 'pwa-badge'
  | 'offline';

export interface LogoAssetMeta {
  id: OfficialLogoVariant;
  label: string;
  description: string;
  src: string;
  srcSmall: string;
  webp: string;
  background: 'dark' | 'light';
  aspectRatio: string;
  recommendedFor: LogoPlacement[];
}

export const OFFICIAL_LOGOS: Record<OfficialLogoVariant, LogoAssetMeta> = {
  logo_1: {
    id: 'logo_1',
    label: 'ZENTRO Horizontal (Dark)',
    description: 'Glowing cyan Z emblem with vertical divider and ZENTRO NETWORKS wordmark on obsidian-teal ground.',
    src: '/logos/zentro_logo_1.png',
    srcSmall: '/logos/zentro_logo_1-sm.webp',
    webp: '/logos/zentro_logo_1.webp',
    background: 'dark',
    aspectRatio: '1600 / 492',
    recommendedFor: ['desktop-nav', 'tablet-nav', 'footer', 'admin-sidebar'],
  },
  logo_2: {
    id: 'logo_2',
    label: 'ZENTRO Emblem Square (App Icon)',
    description: 'Rounded-square neon cyan Z emblem ideal for PWA icons, favicons, and collapsed sidebars.',
    src: '/logos/zentro_logo_2.png',
    srcSmall: '/logos/zentro_logo_2-sm.webp',
    webp: '/logos/zentro_logo_2.webp',
    background: 'dark',
    aspectRatio: '1600 / 1513',
    recommendedFor: ['admin-sidebar-collapsed', 'mobile-nav'],
  },
  logo_3: {
    id: 'logo_3',
    label: 'ZENTRO Monochrome (Light)',
    description: 'Crisp black horizontal wordmark designed for editorial light backgrounds.',
    src: '/logos/zentro_logo_3.png',
    srcSmall: '/logos/zentro_logo_3-sm.webp',
    webp: '/logos/zentro_logo_3.webp',
    background: 'light',
    aspectRatio: '1600 / 459',
    recommendedFor: ['desktop-nav', 'tablet-nav', 'admin-sidebar'],
  },
  logo_4: {
    id: 'logo_4',
    label: 'ZENTRO Pill Badge (Dark)',
    description: 'Cyan pill-framed horizontal wordmark for PWA install badges and dark hero headers.',
    src: '/logos/zentro_logo_4.png',
    srcSmall: '/logos/zentro_logo_4-sm.webp',
    webp: '/logos/zentro_logo_4.webp',
    background: 'dark',
    aspectRatio: '1600 / 541',
    recommendedFor: ['pwa-badge'],
  },
  logo_5: {
    id: 'logo_5',
    label: 'ZENTRO Stacked Emblem (Hero / Auth)',
    description: 'Large metallic orbital Z emblem over ZENTRO NETWORKS for hero reveals, login, and splash screens.',
    src: '/logos/zentro_logo_5.png',
    srcSmall: '/logos/zentro_logo_5-sm.webp',
    webp: '/logos/zentro_logo_5.webp',
    background: 'dark',
    aspectRatio: '1600 / 1280',
    recommendedFor: ['hero', 'admin-login', 'loading', 'offline'],
  },
};

export function resolveLogoForPlacement(
  placement: LogoPlacement,
  theme: 'dark' | 'light' = 'dark',
  override?: OfficialLogoVariant
): OfficialLogoVariant {
  if (override && OFFICIAL_LOGOS[override]) return override;
  switch (placement) {
    case 'desktop-nav':
    case 'tablet-nav':
    case 'admin-sidebar':
      return theme === 'light' ? 'logo_3' : 'logo_1';
    case 'mobile-nav':
      return theme === 'light' ? 'logo_3' : 'logo_1';
    case 'footer':
      return 'logo_1';
    case 'admin-sidebar-collapsed':
      return 'logo_2';
    case 'pwa-badge':
      return 'logo_4';
    case 'hero':
    case 'admin-login':
    case 'loading':
    case 'offline':
      return 'logo_5';
    default:
      return theme === 'light' ? 'logo_3' : 'logo_1';
  }
}

export interface ZentroLogoProps {
  placement?: LogoPlacement;
  theme?: 'dark' | 'light';
  variant?: OfficialLogoVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'header-responsive';
  animated?: 'none' | 'glow' | 'reveal' | 'orbital';
  className?: string;
  alt?: string;
  customWidthPx?: number;
}

const SIZE_CLASSES: Record<NonNullable<ZentroLogoProps['size']>, string> = {
  xs: 'h-7 w-auto',
  sm: 'h-9 w-auto',
  md: 'h-11 w-auto',
  lg: 'h-16 w-auto',
  xl: 'h-24 w-auto',
  'header-responsive': 'w-[140px] sm:w-[162px] lg:w-[188px] h-auto max-h-14',
};

export const ZentroLogo: React.FC<ZentroLogoProps> = ({
  placement = 'desktop-nav',
  theme = 'dark',
  variant,
  size = 'md',
  animated = 'none',
  className = '',
  alt = 'ZENTRO NETWORKS — Connect. Create. Conquer.',
  customWidthPx,
}) => {
  const resolvedKey = resolveLogoForPlacement(placement, theme, variant);
  const meta = OFFICIAL_LOGOS[resolvedKey];
  const useFullRes =
    size === 'lg' ||
    size === 'xl' ||
    size === 'header-responsive' ||
    placement === 'hero' ||
    placement === 'admin-login';
  const imgSrc = useFullRes ? meta.webp : meta.srcSmall;

  const animClass =
    animated === 'glow'
      ? 'drop-shadow-[0_0_18px_rgba(0,169,157,0.45)] transition-transform duration-500 hover:scale-[1.02]'
      : animated === 'reveal'
      ? 'transition-all duration-700 ease-out'
      : animated === 'orbital'
      ? 'drop-shadow-[0_0_24px_rgba(0,169,157,0.55)] animate-pulse'
      : '';

  return (
    <picture className={`inline-flex items-center select-none ${animClass} ${className}`}>
      <source srcSet={imgSrc} type="image/webp" />
      <img
        src={meta.src}
        alt={alt}
        loading={placement === 'hero' || placement === 'desktop-nav' ? 'eager' : 'lazy'}
        decoding="async"
        style={customWidthPx ? { width: `${customWidthPx}px`, height: 'auto' } : undefined}
        className={`object-contain rounded-md ${customWidthPx ? '' : SIZE_CLASSES[size]}`}
      />
    </picture>
  );
};
