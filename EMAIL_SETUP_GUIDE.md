# 📧 Email Setup Guide for PrepTrack

This guide will help you configure email functionality for password reset in PrepTrack.

## 🎯 What You Need

1. **Gmail account** (recommended for development)
2. **2-factor authentication** enabled on your Gmail
3. **App password** generated for PrepTrack

## 🔧 Step-by-Step Setup

### Step 1: Enable 2-Factor Authentication

1. Go to your Google Account: https://myaccount.google.com/
2. Click on "Security" in the left menu
3. Under "Signing in to Google", enable "2-Step Verification"
4. Follow the setup process

### Step 2: Generate App Password

1. In Google Account Security, go to "2-Step Verification"
2. Scroll down to "App passwords"
3. Click on "Generate new password"
4. Enter "PrepTrack" as the app name
5. Click "Generate"
6. Copy the 16-character password (this is your EMAIL_PASS)

### Step 3: Update Environment Variables

Update your `.env` file in the backend folder:

```env
# Email configuration (for password reset, notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_generated_16_character_app_password
```

**Example:**
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=john.doe@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

### Step 4: Test Configuration

Run the email setup helper:

```bash
cd backend
node setup-email.js
```

### Step 5: Test Password Reset

1. Start the backend server
2. Go to the login page
3. Click "Forgot your password?"
4. Enter your email
5. Check your email inbox for the reset link

## 🔄 Alternative Email Providers

### Outlook/Hotmail

```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your_email@outlook.com
EMAIL_PASS=your_password
```

### Yahoo Mail

```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_USER=your_email@yahoo.com
EMAIL_PASS=your_app_password
```

## 🛠️ Troubleshooting

### Common Issues

1. **"Less secure app access" error**
   - Enable 2-factor authentication
   - Use app passwords (not your regular password)

2. **"Authentication failed" error**
   - Double-check your email and password
   - Ensure app password is correct (16 characters)

3. **"Connection refused" error**
   - Check SMTP host and port
   - Ensure firewall allows SMTP connections

4. **"Email not received"**
   - Check spam/junk folder
   - Verify sender email address
   - Try sending to a different email

### Debug Mode

To debug email issues, check the backend console logs:

```bash
cd backend
npm start
```

Look for these messages:
- `"Password reset link:"` - Shows the reset URL
- `"Password reset email sent successfully"` - Email was sent
- `"Error sending password reset email"` - Email failed

## 📱 What Users Will Receive

When users click "Forgot your password?", they'll receive a professional email with:

- 📧 **Subject**: "Password Reset Request - PrepTrack"
- 🔗 **Reset Button**: Direct link to reset password
- ⏰ **Expiry Warning**: Link expires in 1 hour
- 🔒 **Security Info**: Reassurance about security
- 📋 **Alternative Link**: Copy-paste URL if button doesn't work

## 🎉 Success Indicators

You'll know it's working when:

1. ✅ Backend logs show: `"Password reset email sent successfully"`
2. ✅ User receives professional email in their inbox
3. ✅ Email contains working reset link
4. ✅ Reset link opens the password reset page
5. ✅ User can successfully reset their password

## 🚀 Production Deployment

For production:

1. Use a dedicated email service (SendGrid, Mailgun, AWS SES)
2. Update SMTP settings accordingly
3. Set `NODE_ENV=production`
4. Use production email addresses
5. Monitor email deliverability

## 📞 Support

If you need help:

1. Check the backend console logs
2. Verify your .env configuration
3. Test with the setup helper script
4. Check your email provider's SMTP settings

---

**Ready? Once you've set up your email credentials, the forgot password functionality will work perfectly!** 🎉

# Email Setup Guide

This guide will help you configure the email service for the project.

## Environment Variables
Ensure the following environment variables are set correctly in your `.env` file:

- `EMAIL_HOST`: The SMTP host (e.g., `smtp.gmail.com` for Gmail).
- `EMAIL_PORT`: The SMTP port (e.g., `465` for secure connections, `587` for TLS).
- `EMAIL_USER`: The email address used to send emails.
- `EMAIL_PASS`: The password or app-specific password for the email account.
- `FRONTEND_URL`: The base URL of the frontend (e.g., `http://localhost:3001`).

## Testing Email Configuration
You can test the email configuration using the `testEmailConfiguration` method in `emailService.js`:

1. Open the `emailService.js` file.
2. Call the `testEmailConfiguration` method:

   ```javascript
   const emailService = require('./services/emailService');

   emailService.testEmailConfiguration().then(console.log).catch(console.error);
   ```

3. Check the console output for success or error messages.

## Debugging Email Issues
If you are not receiving emails:

1. **Check Backend Logs**:
   - Look for errors in the terminal where the backend is running.
   - Ensure the `emailService.sendPasswordResetEmail` method is being called.

2. **Verify Environment Variables**:
   - Double-check the values in your `.env` file.
   - Ensure there are no typos or missing variables.

3. **Test the Forgot Password Flow**:
   - Use the `test-email-now.js` script to simulate a forgot password request.
   - Check the backend logs for the generated reset URL and any errors.

4. **Check Spam Folder**:
   - Sometimes emails may be marked as spam by the recipient's email provider.

5. **Enable Less Secure Apps (if using Gmail)**:
   - If you are using a Gmail account, ensure that "Less Secure Apps" access is enabled or use an app-specific password.

6. **Firewall or Network Issues**:
   - Ensure that your server can connect to the SMTP server. Check for any firewall or network restrictions.

## Contact Support
If you are still facing issues, please contact the project administrator or support team with the backend logs and details of the issue.
