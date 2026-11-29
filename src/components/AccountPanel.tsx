'use client';

import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetSessionQuery, useLoginMutation, useLogoutMutation, useUpdateProfileMutation } from '@/store/authApi';
import { AVATAR_COLORS, type SessionUser } from '@/types/content';
import { PageHeading, Spinner } from './common/States';

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className="field mt-1" {...props} />
    </label>
  );
}

function SignInForm() {
  const { t } = useTranslation();
  const [signUp, setSignUp] = useState(false);
  const [login, { isLoading, isError, reset }] = useLoginMutation();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const bind = (key: keyof typeof form) => ({
    name: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void login({ email: form.email, password: form.password, name: signUp ? form.name : undefined });
  };

  return (
    <div className="max-w-md">
      <PageHeading title={t(signUp ? 'account.signUpTitle' : 'account.signInTitle')} subtitle={t('account.demo')} />
      <form className="panel space-y-4" onSubmit={submit}>
        {signUp && <Field label={t('account.name')} {...bind('name')} required maxLength={50} autoComplete="name" />}
        <Field label={t('account.email')} {...bind('email')} type="email" required autoComplete="email" />
        <Field label={t('account.password')} {...bind('password')} type="password" required minLength={8} maxLength={128} autoComplete={signUp ? 'new-password' : 'current-password'} />
        {isError && <p role="alert" className="text-sm text-danger">{t('account.failed')}</p>}
        <button type="submit" className="btn w-full" disabled={isLoading}>
          {t(signUp ? 'account.signUpTitle' : 'account.signInTitle')}
        </button>
        <button
          type="button"
          className="w-full text-sm text-accent underline"
          onClick={() => {
            setSignUp(!signUp);
            reset();
          }}
        >
          {t(signUp ? 'account.toSignIn' : 'account.toSignUp')}
        </button>
      </form>
    </div>
  );
}

function ProfileForm({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [avatarColor, setColor] = useState(user.avatarColor);
  const [update, status] = useUpdateProfileMutation();
  const [logout] = useLogoutMutation();

  return (
    <div className="max-w-md">
      <PageHeading title={t('account.profile')} subtitle={user.email} />
      <form
        className="panel space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void update({ name, bio, avatarColor });
        }}
      >
        <Field label={t('account.name')} value={name} required maxLength={50} onChange={(e) => setName(e.target.value)} />
        <label className="block text-sm font-medium">
          {t('account.bio')}
          <textarea className="field mt-1" rows={3} maxLength={160} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <fieldset>
          <legend className="text-sm font-medium">{t('account.color')}</legend>
          <div className="mt-2 flex gap-3">
            {AVATAR_COLORS.map((color) => (
              <input
                key={color}
                type="radio"
                name="color"
                aria-label={color}
                checked={avatarColor === color}
                onChange={() => setColor(color)}
                className="size-8 cursor-pointer appearance-none rounded-full checked:ring-4 checked:ring-accent"
                style={{ background: color }}
              />
            ))}
          </div>
        </fieldset>
        {status.isSuccess && <p role="status" className="text-sm">{t('account.saved')}</p>}
        {status.isError && <p role="alert" className="text-sm text-danger">{t('account.saveFailed')}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn" disabled={status.isLoading}>{t('account.save')}</button>
          <button type="button" className="btn-secondary" onClick={() => void logout()}>{t('account.signOut')}</button>
        </div>
      </form>
    </div>
  );
}

export function AccountPanel() {
  const { data, isLoading } = useGetSessionQuery();
  if (isLoading) return <Spinner />;
  return data?.user ? <ProfileForm key={data.user.email} user={data.user} /> : <SignInForm />;
}
