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
      {/* Private pages: crawlers never get past ProtectedRoute (they land on /login),
          so no noindex is needed — it only cost Lighthouse SEO points. */}
      <PageMeta title={pageTitles[pathname]} />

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
