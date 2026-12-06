import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { PageMeta, PageTransition } from '@/shared/ui';
import { BottomNav, Sidebar, TopBar } from '@/widgets';

import { pageTitles } from './config';
import styles from './styles.module.scss';

function AppLayout() {
  const { pathname } = useLocation();

  return (
    <div className={styles['layout']}>
      {/* Everything behind login is private: titled for the tab, hidden from search. */}
      <PageMeta title={pageTitles[pathname]} isNoIndex />

      <Sidebar />

      <div className={styles['content-area']}>
        <TopBar />

        <main className={styles['main']}>
          {/* Pages load lazily; the shell stays on screen while a page chunk downloads. */}
          <Suspense fallback={null}>
            <PageTransition>
              <Outlet />
            </PageTransition>
          </Suspense>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}

export default AppLayout;
