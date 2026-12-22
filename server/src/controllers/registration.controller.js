import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  cancelRegistration,
  getMyRegistration,
  registerForHackathon,
} from '../services/registration.service.js';

export const register = asyncHandler(async (req, res) => {
  const registration = await registerForHackathon(
    req.validated.params.hackathonId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Successfully registered for hackathon',
    data: { registration },
  });
});

export const cancel = asyncHandler(async (req, res) => {
  const registration = await cancelRegistration(
    req.validated.params.hackathonId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Registration cancelled successfully',
    data: { registration },
  });
});

export const getMine = asyncHandler(async (req, res) => {
  const registration = await getMyRegistration(
    req.validated.params.hackathonId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: registration ? 'Registration retrieved' : 'Not registered for this hackathon',
    data: { registration },
  });
});
