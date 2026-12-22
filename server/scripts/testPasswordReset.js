require('dotenv').config({
  path: require('path').resolve(__dirname, '../.env'),
})

const mongoose = require('mongoose')
const assert = require('assert')
const crypto = require('crypto')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const connectDB = require('../config/db')
const User = require('../models/User')
const { resetPassword } = require('../services/userService')
const authenticate = require('../middlewares/authMiddleware')

const runAuthenticationCheck = (token) => {
  return new Promise((resolve, reject) => {
    let responseStatus
    let responseBody
    let nextCalled = false

    const req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    }

    const finish = () => {
      resolve({
        responseStatus,
        responseBody,
        nextCalled,
        authenticatedUser: req.user,
      })
    }

    const res = {
      status(statusCode) {
        responseStatus = statusCode
        return this
      },

      json(body) {
        responseBody = body
        finish()
        return this
      },
    }

    const next = (error) => {
      if (error) {
        reject(error)
        return
      }

      nextCalled = true
      finish()
    }

    authenticate(req, res, next)
  })
}

const TEST_PASSWORD = 'OldPassword123'
const NEW_PASSWORD = 'NewPassword123'

const TEST_EMAIL = `password-reset-test-${crypto.randomUUID()}@example.com`

const runTest = async () => {
  let testUser

  try {
    await connectDB()

    console.log('\nMongoDB connected for password reset test.')

    // Step 1: Create an isolated temporary user.
    const hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10)

    testUser = await User.create({
      name: 'Password Reset Test User',
      email: TEST_EMAIL,
      password: hashedPassword,
    })

    console.log('Temporary test user created:', testUser.email)
    console.log('Initial token version:', testUser.tokenVersion)

    if (testUser.tokenVersion !== 0) {
      throw new Error('Expected initial token version to be 0')
    }

    // Step 2: Generate a secure reset token.
    const resetToken = crypto.randomBytes(32).toString('hex')

    const tokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex')

    const resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000)

    await User.findByIdAndUpdate(testUser._id, {
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires,
    })

    // Step 3: Verify what MongoDB actually stored.
    const storedUser = await User.findById(testUser._id).select(
      '+resetPasswordTokenHash +resetPasswordExpires',
    )

    assert.strictEqual(
      storedUser.resetPasswordTokenHash,
      tokenHash,
      'Stored token hash does not match',
    )

    assert.notStrictEqual(
      storedUser.resetPasswordTokenHash,
      resetToken,
      'Raw reset token must never be stored',
    )

    assert.strictEqual(
      storedUser.resetPasswordTokenHash.length,
      64,
      'Expected a 64-character SHA-256 hash',
    )

    assert(
      storedUser.resetPasswordExpires > new Date(),
      'Reset token expiry must be in the future',
    )

    console.log('\nToken storage verified.')
    console.log('SHA-256 hash stored:', true)
    console.log('Raw token stored:', false)
    console.log('Expiry is in the future:', true)

    // Generate a JWT representing an existing session.
    const oldJwt = jwt.sign(
      {
        userId: testUser._id,
        role: testUser.role,
        tokenVersion: testUser.tokenVersion,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    )

    console.log('\nExisting JWT created.')
    console.log('JWT token version:', testUser.tokenVersion)

    // Step 4: Execute the real password-reset service.
    await resetPassword(resetToken, NEW_PASSWORD)

    // Step 5: Retrieve the updated user.
    const updatedUser = await User.findById(testUser._id).select(
      '+resetPasswordTokenHash +resetPasswordExpires',
    )

    assert(updatedUser, 'Test user should still exist')

    // Verify the new password.
    const newPasswordMatches = await bcrypt.compare(
      NEW_PASSWORD,
      updatedUser.password,
    )

    assert.strictEqual(
      newPasswordMatches,
      true,
      'New password was not saved correctly',
    )

    // Verify the old password no longer works.
    const oldPasswordMatches = await bcrypt.compare(
      TEST_PASSWORD,
      updatedUser.password,
    )

    assert.strictEqual(
      oldPasswordMatches,
      false,
      'Old password should no longer match',
    )

    // Verify existing sessions are invalidated.
    assert.strictEqual(
      updatedUser.tokenVersion,
      1,
      'Token version should increment to 1',
    )

    // Verify reset credentials are removed.
    assert.strictEqual(
      updatedUser.resetPasswordTokenHash,
      undefined,
      'Reset token hash should be removed',
    )

    assert.strictEqual(
      updatedUser.resetPasswordExpires,
      undefined,
      'Reset expiry should be removed',
    )

    // Verify that the old JWT is now invalidated.
    const decodedOldJwt = jwt.verify(oldJwt, process.env.JWT_SECRET)

    assert.strictEqual(
      decodedOldJwt.tokenVersion,
      0,
      'Old JWT should contain token version 0',
    )

    assert.notStrictEqual(
      decodedOldJwt.tokenVersion,
      updatedUser.tokenVersion,
      'Old JWT should no longer match the current token version',
    )

    // Generate a JWT representing a new session.
    const newJwt = jwt.sign(
      {
        userId: updatedUser._id,
        role: updatedUser.role,
        tokenVersion: updatedUser.tokenVersion,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    )

    const decodedNewJwt = jwt.verify(newJwt, process.env.JWT_SECRET)

    assert.strictEqual(
      decodedNewJwt.tokenVersion,
      updatedUser.tokenVersion,
      'New JWT should match the current token version',
    )

    console.log('\nJWT version verification passed.')
    console.log('Old JWT version:', decodedOldJwt.tokenVersion)
    console.log('Current database version:', updatedUser.tokenVersion)
    console.log('New JWT version:', decodedNewJwt.tokenVersion)

    // Verify that the actual authentication middleware rejects the old JWT.
    const oldJwtResult = await runAuthenticationCheck(oldJwt)

    assert.strictEqual(
      oldJwtResult.responseStatus,
      401,
      'Old JWT should be rejected with HTTP 401',
    )

    assert.strictEqual(
      oldJwtResult.nextCalled,
      false,
      'Middleware should not call next() for the old JWT',
    )

    // Verify that the authentication middleware accepts the new JWT.
    const newJwtResult = await runAuthenticationCheck(newJwt)

    assert.strictEqual(
      newJwtResult.nextCalled,
      true,
      'Middleware should call next() for the new JWT',
    )

    assert.strictEqual(
      newJwtResult.authenticatedUser.tokenVersion,
      1,
      'Authenticated user should have token version 1',
    )

    console.log('\nAuthentication middleware verification passed.')
    console.log('Old JWT rejected:', oldJwtResult.responseStatus)
    console.log('New JWT accepted:', newJwtResult.nextCalled)

    console.log('\nPassword reset verified.')
    console.log('New password accepted:', true)
    console.log('Old password rejected:', true)
    console.log('Token version:', updatedUser.tokenVersion)
    console.log('Reset credentials cleared:', true)

    // Step 6: Verify that the reset token cannot be reused.
    let reuseError

    try {
      await resetPassword(resetToken, 'AnotherPassword123')
    } catch (error) {
      reuseError = error
    }

    assert(reuseError, 'Reusing a reset token should fail')

    assert.strictEqual(
      reuseError.statusCode,
      400,
      'Reusing a reset token should return HTTP 400',
    )

    console.log('\nSingle-use token verified.')
    console.log('Reused token rejected:', true)
    console.log('HTTP status:', reuseError.statusCode)

    // Step 7: Verify that an expired reset token is rejected.
    const expiredToken = crypto.randomBytes(32).toString('hex')

    const expiredTokenHash = crypto
      .createHash('sha256')
      .update(expiredToken)
      .digest('hex')

    await User.findByIdAndUpdate(testUser._id, {
      resetPasswordTokenHash: expiredTokenHash,
      resetPasswordExpires: new Date(Date.now() - 1000),
    })

    let expiryError

    try {
      await resetPassword(expiredToken, 'AnotherPassword123')
    } catch (error) {
      expiryError = error
    }

    assert(expiryError, 'An expired reset token should be rejected')

    assert.strictEqual(
      expiryError.statusCode,
      400,
      'An expired reset token should return HTTP 400',
    )

    // Verify that an expired token does not change the password or session version.
    const userAfterExpiredAttempt = await User.findById(testUser._id)

    const passwordAfterExpiredAttempt = await bcrypt.compare(
      NEW_PASSWORD,
      userAfterExpiredAttempt.password,
    )

    assert.strictEqual(
      passwordAfterExpiredAttempt,
      true,
      'Expired token must not change the existing password',
    )

    assert.strictEqual(
      userAfterExpiredAttempt.tokenVersion,
      1,
      'Expired token must not increment the token version',
    )

    console.log('Existing password preserved:', true)
    console.log('Token version unchanged:', true)

    console.log('\nExpired token verification passed.')
    console.log('Expired token rejected:', true)
    console.log('HTTP status:', expiryError.statusCode)
  } catch (error) {
    console.error('\nTEST ERROR:', error.message)
    process.exitCode = 1
  } finally {
    // Delete only the temporary user created by this test.
    if (testUser) {
      await User.deleteOne({ _id: testUser._id })
      console.log('\nTemporary test user deleted.')
    }

    await mongoose.disconnect()
    console.log('MongoDB disconnected.')
  }
}

runTest()
