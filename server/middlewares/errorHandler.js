const errorMiddleware = (err, req, res, next) => {
  console.error(err)

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID',
    })
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: err.message,
    })
  }

  if (err.code === 11000) {
    const isEmailConflict = err.keyPattern?.email

    return res.status(409).json({
      success: false,
      message: isEmailConflict
        ? 'Email address is already in use'
        : 'A record with this value already exists',
    })
  }

  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    })
  }

  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  })
}

module.exports = errorMiddleware
