// Direct imports: the '@/widgets' barrel would pull every widget into the public bundle.
import AuthLayout from '@/widgets/AuthLayout';
import PasswordResetForm from '@/widgets/PasswordResetForm';

import { PageMeta } from '@/shared/ui';

import styles from './styles.module.scss';

function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <PageMeta
        title="Reset password"
        isNoIndex
      />

      <div className={styles['forgot-password-page']}>
        <PasswordResetForm mode="request" />
      </div>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
