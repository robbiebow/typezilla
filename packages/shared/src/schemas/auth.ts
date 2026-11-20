import { z } from 'zod';

/**
 * Password complexity (Bugzilla parity): at least 8 characters mixing letters
 * and digits, and not trivially derived from the account email. `email` is
 * optional so the same policy applies wherever the account email is unknown
 * (e.g. token-based resets, where only the length/mix rules can apply).
 */
export function passwordPolicy(email?: string) {
  return z.string().superRefine((password, ctx) => {
    if (password.length < 8) {
      ctx.addIssue({ code: 'custom', message: 'password must be at least 8 characters' });
      return;
    }
    if (!/[a-z]/i.test(password) || !/\d/.test(password)) {
      ctx.addIssue({ code: 'custom', message: 'password must mix letters and digits' });
      return;
    }
    if (email && password.toLowerCase().includes(email.toLowerCase())) {
      ctx.addIssue({ code: 'custom', message: 'password must not contain the email address' });
    }
  });
}

export const registerSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(8),
    realName: z.string().min(1).max(191).optional(),
  })
  .superRefine((data, ctx) => {
    const check = passwordPolicy(data.email);
    const result = check.safeParse(data.password);
    if (!result.success) {
      ctx.addIssue({ code: 'custom', message: result.error.issues[0].message });
    }
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createApiKeySchema = z.object({
  name: z.string().min(1),
  description: z.string().max(255).optional(),
});

export const activateSchema = z.object({ token: z.string().min(1) });

export const unlockSchema = z.object({ email: z.string().email() });

export const emailChangeSchema = z.object({
  password: z.string().min(1),
  newEmail: z.string().email(),
});

export const tokenSchema = z.object({ token: z.string().min(1) });

export const forgotPasswordSchema = z.object({ email: z.string().email() });

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordPolicy(),
});

export type RegisterInput = z.input<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
