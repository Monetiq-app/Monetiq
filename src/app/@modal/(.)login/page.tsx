import LoginPage from '@/app/(auth)/login/page';
import { AuthModal } from '@/components/auth/AuthModal';

export default function LoginModalPage() {
  return (
    <AuthModal>
      <LoginPage />
    </AuthModal>
  );
}