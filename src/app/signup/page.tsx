'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Text, Title } from 'rizzui';
import toast from 'react-hot-toast';
import { PiEye, PiEyeSlash } from 'react-icons/pi';
import AuthWrapperOne from '@/app/shared/auth-layout/auth-wrapper-one';
import { registerSchema, RegisterSchema } from '@/validators/register.schema';
import { routes } from '@/config/routes';
import Image from 'next/image';
import dashboardImg from '@public/welcome-laptop.png';

export default function SignUpPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit: SubmitHandler<RegisterSchema> = async (data) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          confirmPassword: data.confirmPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Registration failed');
      }

      toast.success('Registration successful! Please sign in.');
      router.push(routes.signIn);
    } catch (error: any) {
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthWrapperOne
      title={
        <>
          Welcome! Please{' '}
          <span className="font-semibold text-primary">Sign up</span> to
          continue.
        </>
      }
      description="By signing up, you will gain access to exclusive content, special offers, and be the first to hear about exciting news and updates."
      bannerTitle="The simplest way to manage your workspace."
      bannerDescription="Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet sint velit officia consequat duis."
      isSocialLoginActive={true}
      isSignIn={false}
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
            type="text"
            label="Name"
            placeholder="Enter your name"
            className="[&>label>span]:font-medium"
            {...register('name')}
            error={errors.name?.message}
          />
        </div>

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
            type={showPassword ? 'text' : 'password'}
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

        <div>
          <Input
            type={showConfirmPassword ? 'text' : 'password'}
            label="Confirm Password"
            placeholder="Confirm your password"
            className="[&>label>span]:font-medium"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
            suffix={
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="flex items-center justify-center px-2 text-gray-500 transition hover:text-gray-700"
              >
                {showConfirmPassword ? (
                  <PiEyeSlash className="h-5 w-5" />
                ) : (
                  <PiEye className="h-5 w-5" />
                )}
              </button>
            }
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isLoading}
        >
          Sign up →
        </Button>

        <div className="text-center">
          <Text className="text-sm text-gray-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => router.push(routes.signIn)}
              className="font-semibold text-primary hover:underline"
            >
              Sign In
            </button>
          </Text>
        </div>
      </form>
    </AuthWrapperOne>
  );
}
