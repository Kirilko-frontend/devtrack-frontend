import { useSearchParams } from 'react-router-dom';

// Direct imports: the '@/widgets' barrel would pull every widget into the public bundle.
import AuthLayout from '@/widgets/AuthLayout';
import PasswordResetForm from '@/widgets/PasswordResetForm';

import { PageMeta } from '@/shared/ui';

import styles from './styles.module.scss';

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();

  return (
    <AuthLayout>
      <PageMeta
        title="Set a new password"
        isNoIndex
      />

      <div className={styles['reset-password-page']}>
        <PasswordResetForm mode="reset" token={searchParams.get('token')} />
      </div>
    </AuthLayout>
  );
}

export default ResetPasswordPage;
