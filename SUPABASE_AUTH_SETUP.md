# Supabase Authentication Setup

## Enable Email/Password Authentication

To use the new login features, you need to configure your Supabase project:

### 1. Enable Email/Password Provider

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/vzoukgchfnsgcdebrcng
2. Navigate to **Authentication > Providers**
3. Find **Email** provider and make sure it's **enabled**
4. Configure these settings:
   - ✅ **Enable email provider**
   - ✅ **Confirm email** (recommended for security)
   - ✅ **Enable email confirmations**

### 2. Configure Auth Settings

Go to **Authentication > Settings** and configure:

**Site URL**: `http://localhost:3000`

**Redirect URLs** (add all of these):
```
http://localhost:3000/auth/callback
http://localhost:3000/dashboard
http://localhost:3000
```

**JWT Expiry**: `3600` (1 hour) or `86400` (24 hours) for remember me

**Refresh Token Expiry**: `2592000` (30 days) for remember me functionality

### 3. Email Templates (Optional)

Go to **Authentication > Email Templates** to customize:
- **Confirm signup** - sent when users create accounts
- **Magic Link** - sent for passwordless login
- **Change email address** - sent when users change email
- **Reset password** - sent for password resets

### 4. Security Settings

**Password Requirements** (recommended):
- Minimum length: 6 characters
- Require uppercase: No (for user convenience)
- Require lowercase: No
- Require numbers: No
- Require special characters: No

**Rate Limiting**:
- Enable rate limiting for auth endpoints
- Max requests per hour: 30 (prevents abuse)

## Testing the New Login Features

### Password Login
1. Go to http://localhost:3000/login
2. Click the **Password** tab
3. Enter email and password
4. Check **Remember me** for 30-day sessions
5. Click **Sign In**

### Magic Link (Existing)
1. Click the **Magic Link** tab
2. Enter your email
3. Check your email for the login link
4. Click the link to authenticate

### Sign Up
1. Click the **Sign Up** tab
2. Enter email and password (min 6 characters)
3. Confirm password
4. Click **Create Account**
5. Check your email to confirm the account
6. Click the confirmation link
7. Return to login page and sign in

## Session Persistence

- **Without "Remember me"**: Session expires when browser closes
- **With "Remember me"**: Session persists for 30 days
- **Auto-refresh**: Tokens automatically refresh before expiring
- **Cross-tab sync**: Login/logout syncs across browser tabs

## Security Features

- ✅ **Password hashing**: Bcrypt with salt
- ✅ **JWT tokens**: Secure session management
- ✅ **Email verification**: Prevents fake accounts
- ✅ **Rate limiting**: Prevents brute force attacks
- ✅ **HTTPS only**: Secure token transmission
- ✅ **Auto logout**: Sessions expire for security

## Troubleshooting

**"Invalid login credentials"**
- Check email/password are correct
- Ensure email is confirmed (check spam folder)
- Try password reset if needed

**"Email not confirmed"**
- Check your email for confirmation link
- Check spam/junk folder
- Resend confirmation from Supabase dashboard

**Session not persisting**
- Clear browser cache and cookies
- Check if "Remember me" was selected
- Verify JWT expiry settings in Supabase

**Magic link not working**
- Check redirect URLs are configured
- Verify email templates are enabled
- Check browser console for errors