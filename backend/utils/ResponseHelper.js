exports.sendSuccessResponse = (
  res,
  data,
  message,
  statusCode = 200,
  status = true
) => {
  return res.status(statusCode).json({
    status,
    data,
    message,
  });
};

exports.sendErrorResponse = (res, message, statusCode = 500) => {
  return res.status(statusCode).json({
    status: false,

    message,
  });
};
