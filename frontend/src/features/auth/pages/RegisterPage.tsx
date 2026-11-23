
import { AuthLayout } from '../components/AuthLayout';
import { AuthCard } from '../components/AuthCard';
import { RegisterForm } from '../components/RegisterForm';

export function RegisterPage() {
    return (
        <AuthLayout>
            <AuthCard
                title="Create Your Account"
                subtitle=""
            >
                <RegisterForm />
            </AuthCard>
        </AuthLayout>
    );
}
