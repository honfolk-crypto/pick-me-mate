import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, type User } from '../api';
import { achievementsFor } from '../lib/achievements';
import { LevelChip } from './LevelChip';
import { forgetPictures } from '../lib/buildPictures';
import { refreshCatalog } from '../lib/catalog';
import { AccountLinks, ProfileMenu } from './Profile';
import { ProductsMenu } from './ProductsMenu';
import { ThemeToggle } from './ThemeToggle';

/** The app bar for pages other than the builder: the logo and the Builder, Products, Gallery and Price history links on the left, the colour theme menu on the right. */
export function SiteHeader({ children, hideLogin = false, account }: { children?: ReactNode; hideLogin?: boolean; account?: User | null }) {
  // A "Log in" link for visitors, and your picture, name and level once logged in. The account page passes its own
  // copy of the account, so changes there show straight away.
  const [me, setMe] = useState<User | null | undefined>(undefined);
  const user = account ?? me;
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  useEffect(() => {
    if (hideLogin) return;
    let live = true;
    api.me().then((r) => { if (live) { setMe(r.user); achievementsFor(r.user); } }, () => {});
    return () => { live = false; };
  }, [hideLogin]);
  const logout = async () => {
    await api.logout().catch(() => {});
    void forgetPictures();
    refreshCatalog();
    achievementsFor(null);
    setMe(null);
    navigate('/');
  };
  const next = encodeURIComponent(pathname + search);
  return (
    <header className="top">
      <Link className="brand" to="/">
        <span className="logo" aria-hidden="true">
          <svg viewBox="0 0 32 32"><path className="bubble" d="M9 3h14a7 7 0 0 1 7 7v8a7 7 0 0 1-7 7H14.5l-6 5.2a.8.8 0 0 1-1.3-.7l.6-4.6A7 7 0 0 1 2 18v-8a7 7 0 0 1 7-7z" /><path className="tick" d="M9.5 14.5l4.3 4.3 8.7-9" /></svg>
        </span>
        <span><h1>pick me mate</h1><small>See your dream PC before you buy a thing</small></span>
      </Link>
      <nav className="sitenav" aria-label="Site">
        <NavLink to="/" end className="navlink">Builder</NavLink>
        <ProductsMenu />
        <NavLink to="/builds" end className="navlink">Gallery</NavLink>
        <NavLink to="/price-history" end className={({ isActive }) => `navlink hide-sm${isActive ? ' active' : ''}`}>Price history</NavLink>
      </nav>
      <div className="actions">
        {children}
        {me === null && !user && <LevelChip className="hide-sm" />}
        {me === null && !user && <Link className="btn" to={`/login?next=${next}`}>Log in</Link>}
        {user && <ProfileMenu user={user}><AccountLinks onLogout={logout} /></ProfileMenu>}
        <ThemeToggle />
      </div>
    </header>
  );
}
