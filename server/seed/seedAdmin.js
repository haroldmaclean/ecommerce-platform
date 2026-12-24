require('dotenv').config()

const mongoose = require('mongoose')
const User = require('../models/User')
const bcrypt = require('bcryptjs')

const seedAdmin = async () => {
  try {
    const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

    if (!MONGO_URI) {
      throw new Error('MONGO_URI is missing from the environment')
    }

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error(
        'ADMIN_EMAIL and ADMIN_PASSWORD must be configured in the environment',
      )
    }

    await mongoose.connect(MONGO_URI)

    const adminEmail = ADMIN_EMAIL
    const adminPassword = ADMIN_PASSWORD

    const existingAdmin = await User.findOne({
      email: adminEmail,
    })

    if (existingAdmin) {
      if (existingAdmin.role !== 'admin') {
        throw new Error(
          'An account with ADMIN_EMAIL already exists but does not have admin privileges',
        )
      }

      console.log('Admin already exists')
      return
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10)

    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
    })

    console.log('Admin created successfully')
  } catch (error) {
    console.error('Admin seed failed:', error.message)
    process.exitCode = 1
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect()
      console.log('MongoDB disconnected.')
    }
  }
}

seedAdmin()
