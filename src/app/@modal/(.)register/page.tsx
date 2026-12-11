import RegisterPage from '@/app/(auth)/register/page';
import { AuthModal } from '@/components/auth/AuthModal';

export default function RegisterModalPage() {
  return (
    <AuthModal>
      <RegisterPage />
    </AuthModal>
  );
}
