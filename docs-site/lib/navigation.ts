export interface NavLink {
  title: string;
  href: string;
}

export interface NavChildGroup {
  title: string;
  items: NavLink[];
}

export type NavChild = NavLink | NavChildGroup;

export interface NavSection {
  title: string;
  icon: 'home' | 'cube' | 'code' | 'help' | 'shield' | 'layers' | 'lock';
  items: NavChild[];
}

export const navigation: NavSection[] = [
  {
    title: 'Getting Started',
    icon: 'home',
    items: [
      { title: 'Overview', href: '/overview' },
      { title: 'Quickstart', href: '/quickstart' },
      { title: 'How a Trade Works', href: '/how-it-works' },
    ],
  },
  {
    title: 'Protocol',
    icon: 'cube',
    items: [
      { title: 'Baskets', href: '/protocol/baskets' },
      { title: 'Buying', href: '/protocol/buy' },
      { title: 'Selling & Redeeming', href: '/protocol/sell' },
      { title: 'Share Price & NAV', href: '/protocol/nav' },
      { title: 'Rebalancing', href: '/protocol/rebalancing' },
      { title: 'Fees', href: '/protocol/fees' },
    ],
  },
  {
    title: 'Tokenized Stocks',
    icon: 'layers',
    items: [
      { title: 'xStocks on X Layer', href: '/stocks/xstocks' },
      { title: 'Trading 24/7', href: '/stocks/weekends' },
    ],
  },
  {
    title: 'TapeOut Circuits',
    icon: 'lock',
    items: [
      { title: 'Why Circuits', href: '/circuits/why' },
      { title: 'Trade Policy', href: '/circuits/policy' },
      { title: 'Market-Risk Breaker', href: '/circuits/breaker' },
      { title: 'Methodologies', href: '/circuits/methodology' },
      { title: 'Verify a Trade', href: '/circuits/verify' },
    ],
  },
  {
    title: 'Studio',
    icon: 'code',
    items: [
      { title: 'Launch a Basket', href: '/studio/launch' },
      { title: 'Community Baskets', href: '/studio/community' },
    ],
  },
  {
    title: 'Security',
    icon: 'shield',
    items: [
      { title: 'Threat Model', href: '/security/threat-model' },
      { title: 'Risks', href: '/security/risks' },
    ],
  },
  {
    title: 'Reference',
    icon: 'help',
    items: [
      { title: 'Deployed Contracts', href: '/reference/contracts' },
      { title: 'Assets, Pools & Feeds', href: '/reference/assets' },
      { title: 'Developers', href: '/reference/developers' },
      { title: 'Glossary', href: '/reference/glossary' },
      { title: 'FAQ', href: '/faq' },
    ],
  },
];

export function flatten(): NavLink[] {
  const out: NavLink[] = [];
  for (const section of navigation) {
    for (const it of section.items) {
      if ('href' in it) out.push(it);
      else for (const sub of it.items) out.push(sub);
    }
  }
  return out;
}

export function findPageInfo(pathname: string): {
  section?: NavSection;
  group?: NavChildGroup;
  current?: NavLink;
} {
  for (const section of navigation) {
    for (const it of section.items) {
      if ('href' in it && it.href === pathname) {
        return { section, current: it };
      }
      if ('items' in it) {
        for (const sub of it.items) {
          if (sub.href === pathname) {
            return { section, group: it, current: sub };
          }
        }
      }
    }
  }
  return {};
}

export function prevNext(pathname: string): { prev: NavLink | null; next: NavLink | null } {
  const flat = flatten();
  const idx = flat.findIndex((x) => x.href === pathname);
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null,
  };
}

/** Derive breadcrumb slug from pathname (shows last segment). */
export function breadcrumbSlug(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  return parts[parts.length - 1] || 'home';
}
