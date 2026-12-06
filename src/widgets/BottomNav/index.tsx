import type { CSSProperties } from 'react';
import { NavLink } from 'react-router-dom';

import { navigation } from '../Sidebar/config';

import styles from './styles.module.scss';

// Phone navigation: the same links as Sidebar, pinned to the bottom within thumb reach.
// Shown only below the `sm` breakpoint; Sidebar hides itself there.
function BottomNav() {
  return (
    <nav className={styles['bottom-nav']} aria-label="Main">
      {navigation.map(({ label, path, icon: Icon }, index) => (
        <NavLink
          key={path}
          to={path}
          style={{ '--i': index } as CSSProperties}
          className={({ isActive }) =>
            `${styles['bottom-nav__link']} ${isActive ? styles['bottom-nav__link--active'] : ''}`
          }
        >
          <span className={styles['bottom-nav__icon']}>
            <Icon size={20} />
          </span>
          <span className={styles['bottom-nav__label']}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default BottomNav;
