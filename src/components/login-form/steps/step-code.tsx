import { Button } from '#/components/ui/button';
import { Input } from '#/components/ui/input';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

type OtpFormValues = {
  code: string;
};

const OTP_EXPIRE_SECONDS = 120;

const StepOtp = () => {
  const [secondsLeft, setSecondsLeft] = useState(OTP_EXPIRE_SECONDS);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<OtpFormValues>({
    mode: 'onChange',
    defaultValues: {
      code: '',
    },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const onSubmit = (data: OtpFormValues) => {
    console.log('OTP Code:', data.code);
  };

  const handleResend = async () => {
    try {
      // await resendOtpMutation.mutateAsync();

      setSecondsLeft(OTP_EXPIRE_SECONDS);
    } catch (error) {
      console.error(error);
    }
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="space-y-2">
        <label htmlFor="code">Verification Code</label>

        <Input
          id="code"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          {...register('code', {
            required: 'Verification code is required',
            pattern: {
              value: /^\d{6}$/,
              message: 'Code must be exactly 6 digits',
            },
          })}
        />

        {errors.code && (
          <p className="text-sm text-destructive">
            {errors.code.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between text-sm">
        {secondsLeft > 0 ? (
          <span>
            Resend available in{' '}
            {minutes}:{seconds.toString().padStart(2, '0')}
          </span>
        ) : (
          <span>You can request a new code.</span>
        )}

        <Button
          type="button"
          variant="ghost"
          onClick={handleResend}
          disabled={secondsLeft > 0}
        >
          Resend Code
        </Button>
      </div>

      <Button type="submit" disabled={!isValid} className="w-full">
        Verify
      </Button>
    </form>
  );
};

export default StepOtp;