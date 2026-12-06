// Direct imports: the '@/widgets' barrel would pull every widget into the public bundle.
import AuthForm from '@/widgets/AuthForm';
import AuthLayout from '@/widgets/AuthLayout';

import { PageMeta } from '@/shared/ui';

import styles from './styles.module.scss';

function LoginPage() {
  return (
    <AuthLayout>
      <PageMeta
        title="Log in"
        description="Log in to DevTrack, your job search tracker for vacancies, interviews, companies and resumes."
      />

      <div className={styles['login-page']}>
        <div className={styles['login-page__body']}>
          <AuthForm type="login" />
        </div>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
