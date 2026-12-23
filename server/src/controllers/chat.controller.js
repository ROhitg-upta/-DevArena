import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  deleteChatMessage,
  editChatMessage,
  listTeamMessages,
} from '../services/chat.service.js';

export const listMessages = asyncHandler(async (req, res) => {
  const data = await listTeamMessages(
    req.validated.params.teamId,
    req.validated?.query || {},
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Messages retrieved successfully',
    data,
  });
});

export const editMessage = asyncHandler(async (req, res) => {
  const message = await editChatMessage(
    req.validated.params.id,
    req.validated.body.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Message updated successfully',
    data: { message },
  });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await deleteChatMessage(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Message deleted successfully',
    data: { message },
  });
});
