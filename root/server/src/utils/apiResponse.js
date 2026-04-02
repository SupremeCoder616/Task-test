const sendSuccessResponse = (
  res,
  {
    statusCode = 200,
    message = 'Request successful',
    data = {},
    meta,
  } = {},
) => {
  const responseBody = {
    success: true,
    data,
    message,
  };

  if (meta) {
    responseBody.meta = meta;
  }

  return res.status(statusCode).json(responseBody);
};

module.exports = {
  sendSuccessResponse,
};
