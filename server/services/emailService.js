const { Resend } = require('resend')

const sendPasswordResetEmail = async (email, resetUrl) => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not configured')
  }

  if (!process.env.EMAIL_FROM) {
    throw new Error('EMAIL_FROM is not configured')
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Reset your Our Store password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>

        <p>We received a request to reset the password for your Our Store account.</p>

        <p>Click the button below to choose a new password:</p>

        <a
          href="${resetUrl}"
          style="
            display: inline-block;
            padding: 12px 20px;
            background-color: #2563eb;
            color: #ffffff;
            text-decoration: none;
            border-radius: 6px;
          "
        >
          Reset Password
        </a>

        <p>This link expires in 15 minutes.</p>

        <p>If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  })

  if (error) {
    throw new Error(`Password reset email failed: ${error.message}`)
  }

  return data
}

module.exports = {
  sendPasswordResetEmail,
}
