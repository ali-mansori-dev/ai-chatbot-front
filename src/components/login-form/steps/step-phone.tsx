import { Button } from '#/components/ui/button';
import { Input } from '#/components/ui/input';
import { useLogin } from '#/context/LoginContext';
import { api } from '#/services/apiClient';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

type FormValues = {
  phone: string;
};

const iranPhoneRegex = /^09\d{9}$/;

const StepPhone = () => {
  const {next} = useLogin()

  const { isPending, mutateAsync } = useMutation({
    mutationFn: async (data: FormValues) => {
      return await api.post(
        'auth/send-otp',
        data,
      );
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    mode: 'onChange',
  });

  const onSubmit =async (data: FormValues) => {
    await mutateAsync(data);
    next()
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='max-w-sm mx-auto space-y'>
      <div >
        <label>Phone Number</label>

        <Input
          type="tel"
          placeholder="09123456789"
          {...register('phone', {
            required: 'Phone number is required',
            pattern: {
              value: iranPhoneRegex,
              message: 'Invalid Iranian mobile number',
            },
          })}
        />

        {errors.phone && (
          <p style={{ color: 'red' }}>
            {errors.phone.message}
          </p>
        )}
      </div>

      <Button type="submit" className='w-full' disabled={!isValid}>
        {isPending ? 'loading' : 'Continue'}
      </Button>
    </form>
  );
};

export default StepPhone;