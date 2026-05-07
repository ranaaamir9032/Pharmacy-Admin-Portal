'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Text, Title, Checkbox } from 'rizzui';
import toast from 'react-hot-toast';
import { PiEye, PiEyeSlash } from 'react-icons/pi';
import AuthWrapperOne from '@/app/shared/auth-layout/auth-wrapper-one';
import { loginSchema, LoginSchema } from '@/validators/login.schema';
import { routes } from '@/config/routes';
import Image from 'next/image';
import dashboardImg from '@public/welcome-laptop.png';

export default function SignInPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (status === 'authenticated') {
      router.push(routes.pharmacy.dashboard);
    }
  }, [status, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@admin.com',
      password: 'admin',
      rememberMe: false,
    },
  });

  const onSubmit: SubmitHandler<LoginSchema> = async (data) => {
    setIsLoading(true);
    try {
      console.log('SignIn: Attempting login with:', { email: data.email });
      
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      console.log('SignIn: NextAuth result:', result);

      if (result?.error) {
        console.error('SignIn: Error from NextAuth:', result.error);
        throw new Error(result.error === 'CredentialsSignin' 
          ? 'Invalid email or password' 
          : result.error);
      }

      if (result?.ok) {
        toast.success('Signed in successfully!');
        router.push(routes.pharmacy.dashboard);
        router.refresh();
      } else {
        throw new Error('Sign in failed. Please try again.');
      }
    } catch (error: any) {
      console.error('SignIn: Full error:', error);
      toast.error(error.message || 'Sign in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthWrapperOne
      title={
        <>
          Welcome back! Please{' '}
          <span className="font-semibold text-primary">Sign in</span> to
          continue.
        </>
      }
      description="By signing up, you will gain access to exclusive content, special offers, and be the first to hear about exciting news and updates."
      bannerTitle="The simplest way to manage your workspace."
      bannerDescription="Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet sint velit officia consequat duis."
      isSocialLoginActive={true}
      isSignIn={true}
      pageImage={
        <Image
          src={dashboardImg}
          alt="Dashboard"
          className="mx-auto aspect-[632/630] max-w-[500px]"
        />
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <Input
            type="email"
            label="Email"
            placeholder="Enter your email"
            className="[&>label>span]:font-medium"
            {...register('email')}
            error={errors.email?.message}
          />
        </div>

        <div>
          <Input
            type={showPassword ? 'text' : ('password' as any)}
            label="Password"
            placeholder="Enter your password"
            className="[&>label>span]:font-medium"
            {...register('password')}
            error={errors.password?.message}
            suffix={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="flex items-center justify-center px-2 text-gray-500 transition hover:text-gray-700"
              >
                {showPassword ? (
                  <PiEyeSlash className="h-5 w-5" />
                ) : (
                  <PiEye className="h-5 w-5" />
                )}
              </button>
            }
          />
        </div>

        <div className="flex items-center justify-between">
          <Checkbox
            label="Remember Me"
            {...register('rememberMe')}
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          <button
            type="button"
            className="text-sm font-medium text-primary hover:underline"
          >
            Forget Password?
          </button>
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isLoading}
        >
          Sign in →
        </Button>

        <div className="text-center">
          <Text className="text-sm text-gray-500">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => router.push('/signup')}
              className="font-semibold text-primary hover:underline"
            >
              Sign Up
            </button>
          </Text>
        </div>
      </form>
    </AuthWrapperOne>
  );
}
