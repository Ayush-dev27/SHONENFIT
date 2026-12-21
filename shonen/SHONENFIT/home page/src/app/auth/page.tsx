import AuthForm from './auth-form';

type AuthPageProps = {
  searchParams: Promise<{ mode?: string | string[] }>;
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  return <AuthForm initialMode={params.mode === 'signup' ? 'signup' : 'login'} />;
}
