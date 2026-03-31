const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    try {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '') : '',
        },
      });
    } catch (error) {
      console.error('Failed to initialize email transporter:', error);
    }
  }

  async sendPasswordResetEmail(userEmail, resetUrl) {
    if (!this.transporter) {
      console.log('Email transporter not initialized, skipping email send');
      return false;
    }

    try {
      const mailOptions = {
        from: `"PrepTrack" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: 'Password Reset Request - PrepTrack',
        html: this.generatePasswordResetEmailTemplate(userEmail, resetUrl),
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Password reset email sent successfully:', result.messageId);
      return true;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      return false;
    }
  }

  generatePasswordResetEmailTemplate(userEmail, resetUrl) {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset - PrepTrack</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: #ffffff;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 15px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 20px;
            margin-bottom: 20px;
          }
          .title {
            color: #2c3e50;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 10px;
          }
          .subtitle {
            color: #7f8c8d;
            font-size: 16px;
            margin-bottom: 30px;
          }
          .reset-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 30px 0;
            transition: transform 0.2s ease;
          }
          .reset-button:hover {
            transform: translateY(-2px);
          }
          .security-info {
            background-color: #f8f9fa;
            border-left: 4px solid #28a745;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 5px 5px 0;
          }
          .security-info h4 {
            color: #28a745;
            margin: 0 0 10px 0;
            font-size: 16px;
          }
          .security-info p {
            margin: 5px 0;
            color: #6c757d;
            font-size: 14px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e9ecef;
            color: #6c757d;
            font-size: 14px;
          }
          .expiry-warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 5px 5px 0;
          }
          .expiry-warning h4 {
            color: #856404;
            margin: 0 0 10px 0;
            font-size: 16px;
          }
          .expiry-warning p {
            margin: 5px 0;
            color: #856404;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">PT</div>
            <h1 class="title">Password Reset Request</h1>
            <p class="subtitle">You requested to reset your password for your PrepTrack account</p>
          </div>

          <div class="expiry-warning">
            <h4>⏰ Time Sensitive</h4>
            <p>This link will expire in 1 hour for security reasons.</p>
          </div>

          <div style="text-align: center;">
            <a href="${resetUrl}" class="reset-button">Reset Your Password</a>
          </div>

          <div class="security-info">
            <h4>🔒 Security Information</h4>
            <p>If you didn't request this password reset, please ignore this email.</p>
            <p>Your password will remain unchanged and your account will stay secure.</p>
            <p>Never share this link with anyone.</p>
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h4 style="color: #495057; margin: 0 0 10px 0;">📧 Alternative Method</h4>
            <p style="color: #6c757d; margin: 5px 0; font-size: 14px;">
              If the button above doesn't work, you can copy and paste this link into your browser:
            </p>
            <p style="word-break: break-all; color: #007bff; font-size: 12px; margin: 10px 0;">
              ${resetUrl}
            </p>
          </div>

          <div class="footer">
            <p>This is an automated message from PrepTrack.</p>
            <p>If you have questions, please contact our support team.</p>
            <p style="margin-top: 10px; font-size: 12px;">
              © 2024 PrepTrack. All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async testEmailConfiguration() {
    if (!this.transporter) {
      return { success: false, message: 'Email transporter not initialized' };
    }

    try {
      await this.transporter.verify();
      return { success: true, message: 'Email configuration is valid' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async sendDeadlineReminderEmail(userEmail, reminderData) {
    if (!this.transporter) {
      this.initializeTransporter();
    }

    const personalLine =
      reminderData.personalizedMessage ||
      (reminderData.timeLeft === '1 hour'
        ? '⚡ Time is running out! Complete your goal now!'
        : '🎯 You have one day left to complete your goal. Stay focused!');

    const deadlineReminderTemplate = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Deadline Reminder - PrepTrack</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
              line-height: 1.6;
              color: #2c3e50;
              background: linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%);
              margin: 0;
              padding: 20px;
              min-height: 100vh;
            }
            
            .email-container {
              max-width: 600px;
              margin: 20px auto;
              background: #ffffff;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 20px 40px rgba(0,0,0,0.1);
              animation: slideIn 0.6s ease-out;
            }
            
            @keyframes slideIn {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            .header {
              background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%);
              color: white;
              padding: 30px;
              text-align: center;
              position: relative;
            }
            
            .alert-icon {
              font-size: 48px;
              margin-bottom: 15px;
              animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
              0% { transform: scale(1); }
              50% { transform: scale(1.1); }
              100% { transform: scale(1); }
            }
            
            .title {
              font-size: 24px;
              font-weight: 700;
              margin-bottom: 8px;
            }
            
            .subtitle {
              font-size: 16px;
              opacity: 0.9;
              font-weight: 400;
            }
            
            .content {
              padding: 30px;
            }
            
            .deadline-card {
              background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
              border-radius: 12px;
              padding: 25px;
              margin: 20px 0;
              border-left: 5px solid #dc2626;
            }
            
            .goal-title {
              font-size: 20px;
              font-weight: 700;
              color: #dc2626;
              margin-bottom: 15px;
            }
            
            .deadline-info {
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin: 20px 0;
              flex-wrap: wrap;
            }
            
            .time-remaining {
              background: #dc2626;
              color: white;
              padding: 15px 20px;
              border-radius: 50px;
              font-size: 18px;
              font-weight: 700;
              text-align: center;
              min-width: 150px;
            }
            
            .deadline-date {
              text-align: center;
              color: #7f1d1d;
              font-size: 16px;
              font-weight: 600;
            }
            
            .urgency-message {
              background: #fef3c7;
              border: 2px solid #dc2626;
              border-radius: 8px;
              padding: 15px;
              margin-top: 20px;
              text-align: center;
            }
            
            .urgency-text {
              color: #dc2626;
              font-weight: 600;
              font-size: 16px;
            }
            
            .cta-section {
              text-align: center;
              margin: 30px 0;
            }
            
            .cta-button {
              display: inline-block;
              background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%);
              color: white;
              padding: 14px 30px;
              text-decoration: none;
              border-radius: 50px;
              font-size: 16px;
              font-weight: 600;
              transition: all 0.3s ease;
              box-shadow: 0 8px 20px rgba(220, 38, 38, 0.3);
            }
            
            .cta-button:hover {
              transform: translateY(-2px);
              box-shadow: 0 12px 25px rgba(220, 38, 38, 0.4);
            }
            
            .footer {
              background: #f8fafc;
              padding: 25px;
              text-align: center;
              border-top: 1px solid #e2e8f0;
            }
            
            .footer-text {
              color: #64748b;
              font-size: 14px;
              margin-bottom: 8px;
            }
            
            .brand {
              font-weight: 700;
              color: #dc2626;
            }
            
            /* Responsive Design */
            @media (max-width: 600px) {
              body {
                padding: 10px;
              }
              
              .email-container {
                margin: 10px auto;
                border-radius: 12px;
              }
              
              .header {
                padding: 25px 20px;
              }
              
              .content {
                padding: 25px 20px;
              }
              
              .deadline-info {
                flex-direction: column;
                gap: 15px;
              }
              
              .time-remaining {
                min-width: 120px;
              }
              
              .cta-button {
                padding: 12px 25px;
                font-size: 15px;
              }
            }
            
            @media (max-width: 480px) {
              .title {
                font-size: 22px;
              }
              
              .goal-title {
                font-size: 18px;
              }
              
              .deadline-card {
                padding: 20px 15px;
              }
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <div class="alert-icon">⏰</div>
              <h1 class="title">Deadline Reminder</h1>
              <p class="subtitle">Your goal deadline is approaching!</p>
            </div>
            
            <div class="content">
              <div class="deadline-card">
                <div class="goal-title">${reminderData.goalTitle}</div>
                
                <div class="deadline-info">
                  <div class="time-remaining">
                    ${reminderData.timeLeft.toUpperCase()} LEFT
                  </div>
                  <div class="deadline-date">
                    📅 ${new Date(reminderData.deadline).toLocaleDateString('en-US', { 
                      weekday: 'long',
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              </div>
              
              <div class="urgency-message">
                <p class="urgency-text" style="white-space:pre-wrap;">
                  ${personalLine.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
                </p>
              </div>
              
              <div class="cta-section">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/goals" class="cta-button">
                  🚀 View Goal
                </a>
              </div>
            </div>
            
            <div class="footer">
              <p class="footer-text">Don't let this deadline pass you by!</p>
              <p class="footer-text">From your friends at <span class="brand">PrepTrack</span></p>
              <p class="footer-text" style="font-size: 12px; margin-top: 10px; opacity: 0.7;">
                Your Smart Placement Preparation Companion
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"PrepTrack" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `⏰ Deadline Reminder: ${reminderData.timeLeft} left for ${reminderData.goalTitle}`,
      html: deadlineReminderTemplate
    };

    try {
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Deadline reminder email error:', error);
      return false;
    }
  }

  /**
   * Strict notice when effective deadline (date + reminder time) passed without completion.
   * Body is a single plain-line message (already personalized).
   */
  async sendMissedDeadlineProgressEmail(userEmail, { subject, message }) {
    if (!this.transporter) {
      this.initializeTransporter();
    }
    if (!this.transporter) {
      console.log('Email transporter not initialized, skipping missed-deadline email');
      return false;
    }
    const safe = String(message || '')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const html = `
      <!DOCTYPE html>
      <html><head><meta charset="UTF-8"></head>
      <body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111827;max-width:560px;margin:0 auto;padding:24px;">
        <h2 style="color:#b91c1c;margin:0 0 12px;">Deadline passed — action required</h2>
        <p style="white-space:pre-wrap;margin:0 0 20px;">${safe}</p>
        <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/goals" style="display:inline-block;background:#b91c1c;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Update your goal</a>
        <p style="font-size:12px;color:#6b7280;margin-top:24px;">PrepTrack</p>
      </body></html>`;
    try {
      await this.transporter.sendMail({
        from: `"PrepTrack" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: subject || 'PrepTrack: deadline passed — please update your goal',
        html
      });
      return true;
    } catch (error) {
      console.error('Missed deadline progress email error:', error);
      return false;
    }
  }

  async sendGoalCompletionEmail(userEmail, goalData) {
    if (!this.transporter) {
      this.initializeTransporter();
    }

    const goalCompletionTemplate = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Goal Completed! - PrepTrack</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
              line-height: 1.6;
              color: #2c3e50;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              margin: 0;
              padding: 20px;
              min-height: 100vh;
            }
            
            .email-container {
              max-width: 600px;
              margin: 20px auto;
              background: #ffffff;
              border-radius: 20px;
              overflow: hidden;
              box-shadow: 0 20px 40px rgba(0,0,0,0.1);
              animation: slideIn 0.6s ease-out;
            }
            
            @keyframes slideIn {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            .header {
              background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
              color: white;
              padding: 40px 30px;
              text-align: center;
              position: relative;
              overflow: hidden;
            }
            
            .header::before {
              content: '';
              position: absolute;
              top: -50%;
              left: -50%;
              width: 200%;
              height: 200%;
              background: radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px);
              background-size: 20px 20px;
              animation: sparkle 20s linear infinite;
            }
            
            @keyframes sparkle {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            
            .success-icon {
              font-size: 64px;
              margin-bottom: 20px;
              animation: bounce 2s infinite;
            }
            
            @keyframes bounce {
              0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
              40% { transform: translateY(-20px); }
              60% { transform: translateY(-10px); }
            }
            
            .title {
              font-size: 28px;
              font-weight: 700;
              margin-bottom: 10px;
              text-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            .subtitle {
              font-size: 16px;
              opacity: 0.9;
              font-weight: 400;
            }
            
            .content {
              padding: 40px 30px;
            }
            
            .achievement-card {
              background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
              border-radius: 16px;
              padding: 30px;
              margin: 30px 0;
              border: 1px solid #e2e8f0;
              position: relative;
            }
            
            .achievement-badge {
              position: absolute;
              top: -15px;
              right: -15px;
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              color: white;
              width: 60px;
              height: 60px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 24px;
              box-shadow: 0 8px 16px rgba(16, 185, 129, 0.3);
              animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
              0% { transform: scale(1); }
              50% { transform: scale(1.05); }
              100% { transform: scale(1); }
            }
            
            .goal-title {
              font-size: 22px;
              font-weight: 700;
              color: #1e293b;
              margin-bottom: 15px;
              line-height: 1.3;
            }
            
            .goal-description {
              color: #64748b;
              font-size: 16px;
              margin-bottom: 25px;
              line-height: 1.5;
            }
            
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 20px;
              margin: 30px 0;
            }
            
            .stat-card {
              background: white;
              border-radius: 12px;
              padding: 20px;
              text-align: center;
              border: 2px solid #f1f5f9;
              transition: all 0.3s ease;
            }
            
            .stat-card:hover {
              transform: translateY(-5px);
              box-shadow: 0 10px 20px rgba(0,0,0,0.1);
              border-color: #4f46e5;
            }
            
            .stat-value {
              font-size: 32px;
              font-weight: 800;
              color: #4f46e5;
              margin-bottom: 8px;
              background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              background-clip: text;
            }
            
            .stat-label {
              color: #64748b;
              font-size: 14px;
              font-weight: 500;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            
            .completion-info {
              background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
              border-radius: 12px;
              padding: 20px;
              margin: 30px 0;
              text-align: center;
              border: 2px solid #fbbf24;
            }
            
            .completion-date {
              font-size: 16px;
              color: #92400e;
              font-weight: 600;
            }
            
            .cta-section {
              text-align: center;
              margin: 40px 0;
            }
            
            .cta-button {
              display: inline-block;
              background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
              color: white;
              padding: 16px 40px;
              text-decoration: none;
              border-radius: 50px;
              font-size: 16px;
              font-weight: 600;
              transition: all 0.3s ease;
              box-shadow: 0 10px 25px rgba(79, 70, 229, 0.3);
              position: relative;
              overflow: hidden;
            }
            
            .cta-button::before {
              content: '';
              position: absolute;
              top: 0;
              left: -100%;
              width: 100%;
              height: 100%;
              background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
              transition: left 0.5s ease;
            }
            
            .cta-button:hover::before {
              left: 100%;
            }
            
            .cta-button:hover {
              transform: translateY(-2px);
              box-shadow: 0 15px 35px rgba(79, 70, 229, 0.4);
            }
            
            .footer {
              background: #f8fafc;
              padding: 30px;
              text-align: center;
              border-top: 1px solid #e2e8f0;
            }
            
            .footer-text {
              color: #64748b;
              font-size: 14px;
              margin-bottom: 10px;
            }
            
            .brand {
              font-weight: 700;
              color: #4f46e5;
            }
            
            .motivational-quote {
              font-style: italic;
              color: #10b981;
              font-weight: 500;
              margin-top: 15px;
              padding: 15px;
              background: rgba(16, 185, 129, 0.1);
              border-radius: 8px;
              border-left: 4px solid #10b981;
            }
            
            /* Responsive Design */
            @media (max-width: 600px) {
              body {
                padding: 10px;
              }
              
              .email-container {
                margin: 10px auto;
                border-radius: 15px;
              }
              
              .header {
                padding: 30px 20px;
              }
              
              .title {
                font-size: 24px;
              }
              
              .content {
                padding: 30px 20px;
              }
              
              .stats-grid {
                grid-template-columns: 1fr;
                gap: 15px;
              }
              
              .stat-card {
                padding: 15px;
              }
              
              .stat-value {
                font-size: 28px;
              }
              
              .cta-button {
                padding: 14px 30px;
                font-size: 15px;
              }
              
              .achievement-badge {
                width: 50px;
                height: 50px;
                font-size: 20px;
                top: -10px;
                right: -10px;
              }
            }
            
            @media (max-width: 480px) {
              .title {
                font-size: 22px;
              }
              
              .goal-title {
                font-size: 20px;
              }
              
              .content {
                padding: 25px 15px;
              }
              
              .achievement-card {
                padding: 25px 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <div class="success-icon">🏆</div>
              <h1 class="title">Goal Achieved!</h1>
              <p class="subtitle">Congratulations ${goalData.userName} on this incredible milestone!</p>
            </div>
            
            <div class="content">
              <div class="achievement-card">
                <div class="achievement-badge">✓</div>
                <div class="goal-title">${goalData.goalTitle}</div>
                ${goalData.goalDescription ? `<div class="goal-description">${goalData.goalDescription}</div>` : ''}
                
                <div class="stats-grid">
                  <div class="stat-card">
                    <div class="stat-value">${goalData.target}</div>
                    <div class="stat-label">Target</div>
                  </div>
                  <div class="stat-card">
                    <div class="stat-value">${goalData.target}</div>
                    <div class="stat-label">Achieved</div>
                  </div>
                  <div class="stat-card">
                    <div class="stat-value">100%</div>
                    <div class="stat-label">Complete</div>
                  </div>
                </div>
              </div>
              
              <div class="completion-info">
                <div class="completion-date">
                  📅 Completed on: ${new Date(goalData.completedAt).toLocaleDateString('en-US', { 
                    weekday: 'long',
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
              
              <div class="motivational-quote">
                "Success is not final, failure is not fatal: it is the courage to continue that counts."
              </div>
              
              <div class="cta-section">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/goals" class="cta-button">
                  🚀 View All Goals
                </a>
              </div>
            </div>
            
            <div class="footer">
              <p class="footer-text">Keep pushing boundaries and achieving greatness! 🌟</p>
              <p class="footer-text">From your friends at <span class="brand">PrepTrack</span></p>
              <p class="footer-text" style="font-size: 12px; margin-top: 15px; opacity: 0.7;">
                Your Smart Placement Preparation Companion
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"PrepTrack" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `🏆 Goal Achieved: ${goalData.goalTitle}`,
      html: goalCompletionTemplate
    };

    try {
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Goal completion email error:', error);
      return false;
    }
  }
}

module.exports = new EmailService();
