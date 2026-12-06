import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

import useAuth from '@/app/providers/useAuth';
import { Empty, Logo, PageMeta } from '@/shared/ui';

import styles from './styles.module.scss';

// Unknown URLs used to render a blank screen. The host still answers 200 (SPA rewrite),
// so noindex keeps these soft-404s out of search results.
function NotFoundPage() {
  const { user } = useAuth();

  return (
    <div className={styles['not-found-page']}>
      <PageMeta title="Page not found" isNoIndex />

      <Link className={styles['not-found-page__brand']} to="/">
        <Logo size={32} />
        DevTrack
      </Link>

      <Empty
        icon={<Compass />}
        title="Page not found"
        description="The link may be broken or the page was moved."
        action={
          <Link className={styles['not-found-page__link']} to={user ? '/dashboard' : '/login'}>
            {user ? 'Back to dashboard' : 'Go to log in'}
          </Link>
        }
      />
    </div>
  );
}

export default NotFoundPage;
