
import { AuthLayout } from '../components/AuthLayout';
import { AuthCard } from '../components/AuthCard';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
    return (
        <AuthLayout>
            <AuthCard
                title="Log In to Your Account"
                subtitle="Welcome back! Ready for another match?"
            >
                <LoginForm />
            </AuthCard>
        </AuthLayout>
    );
}
