# Email Verification Setup

## Overview
The system now requires email verification for new user registrations. Users must verify their email address before they can log in.

## Configuration

### Environment Variables
Add the following to your `.env` file:

```env
# Email Configuration (for sending verification codes)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# JWT Secret (required)
JWT_SECRET=your-secret-key
```

### Gmail Setup (Recommended)
1. Go to your Google Account settings
2. Enable 2-Step Verification
3. Generate an App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "Drug Inventory System" as the name
   - Copy the generated 16-character password
   - Use this as your `EMAIL_PASSWORD` in `.env`

### Alternative Email Services
You can use other email services by changing `EMAIL_SERVICE`:
- Gmail: `gmail`
- Outlook: `outlook`
- Yahoo: `yahoo`
- Custom SMTP: Configure in `backend/utils/emailService.js`

### Development Mode
If email credentials are not configured, the verification code will be:
- Logged to the console (backend)
- Still functional for testing

## User Flow

1. **Registration**: User signs up → receives verification code via email
2. **Verification**: User enters code on verification page
3. **Login**: User can only login after email is verified

## API Endpoints

- `POST /api/auth/register` - Register new user (sends verification code)
- `POST /api/auth/verify-email` - Verify email with code
- `POST /api/auth/resend-verification` - Resend verification code
- `POST /api/auth/login` - Login (requires verified email)

## Features

- ✅ 6-digit verification codes
- ✅ Codes expire after 10 minutes
- ✅ Resend verification code functionality
- ✅ Automatic email sending (or console logging if not configured)
- ✅ Prevents login until email is verified
- ✅ User-friendly error messages

