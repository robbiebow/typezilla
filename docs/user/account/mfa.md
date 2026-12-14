# Set up MFA

Typezilla supports multi-factor authentication (MFA). You can enroll from the
[profile page](/profile). Enrollment and login use the same two-factor
mechanism: an authenticator app generates a 6-digit code that you enter.

## Enroll from the profile page

1. Open the [profile page](/profile).
2. Under "Two-factor authentication", confirm the status line ("Enabled" or
   "Disabled").
3. If disabled, click "Enable two-factor authentication".
4. The [MFA page](/login/mfa) opens with your secret and an otpauth URL. Add
   the secret to your authenticator app.
5. Enter the 6-digit code from the app and click "Activate".

The page then returns you to the profile page, which shows MFA as enabled.

## Sign in with MFA

If your account requires MFA, submitting the [login form](/login) does not
complete the sign-in. Typezilla directs you to the
[MFA page](/login/mfa) instead.

1. Enter the 6-digit code from your authenticator app and click "Verify".
2. Or, if you lost your authenticator app, enter a single-use recovery code
   and click "Use recovery code".

The login completes and you land on the bug list.

Recovery codes are single-use. The current web enrollment flow does not display
your recovery codes; they are returned only by the API activation response. If
you have no recovery codes left, contact an administrator with your account
email.
