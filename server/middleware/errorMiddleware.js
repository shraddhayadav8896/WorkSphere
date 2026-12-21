
const errorHandler = (err, req, res, next) => {
  console.error("Server Error:", err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";

  // MongoDB Invalid ID
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID";
  }

  // MongoDB Duplicate Entry
  if (err.code === 11000) {
    statusCode = 409;
    message = "This record already exists";
  }

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map(item => item.message)
      .join(", ");
  }

  // Multer File Size Error
  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "File size cannot exceed 10 MB";
  }

  res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production" && statusCode === 500
        ? "Internal Server Error"
        : message
  });
};

// NOT FOUND HANDLER
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFound
};
