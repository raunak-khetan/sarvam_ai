import AuthForm from "@/app/auth/auth-form";

type AuthPageProps = {
  searchParams: Promise<{ mode?: string }>;
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  return <AuthForm initialMode={params.mode === "signup" ? "signup" : "signin"} />;
}
