// Direct imports: the '@/widgets' barrel would pull every widget into the public bundle.
import AuthForm from '@/widgets/AuthForm';
import AuthLayout from '@/widgets/AuthLayout';

import { PageMeta } from '@/shared/ui';

import styles from './styles.module.scss';

function RegisterPage() {
  return (
    <AuthLayout>
      <PageMeta
        title="Create account"
        description="Create a free DevTrack account and track every job application, interview and offer in one place."
      />

      <div className={styles['register-page']}>
        <div className={styles['register-page__body']}>
          <AuthForm type="register" />
        </div>
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;
