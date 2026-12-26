import { NavLink } from 'react-router-dom';

/** The two tabs at the top of the pages about you: My builds and Achievements. */
export function MineTabs() {
  return (
    <nav className="mine-tabs" aria-label="Your pages">
      <NavLink to="/my-builds" className="navlink">My builds</NavLink>
      <NavLink to="/achievements" className="navlink">Achievements</NavLink>
    </nav>
  );
}
