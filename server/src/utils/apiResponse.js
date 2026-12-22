export class ApiResponse {
  constructor(success, message, data = null) {
    this.success = success;
    this.message = message;
    this.data = data;
  }
}

export const sendResponse = (res, { statusCode = 200, success = true, message = 'OK', data = null }) => {
  return res.status(statusCode).json(new ApiResponse(success, message, data));
};
