import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  createTeam,
  getMyTeams,
  getTeamById,
  joinTeamByInviteCode,
  leaveTeam,
  listHackathonTeamsForOrganizer,
  lockTeam,
  regenerateInviteCode,
  removeTeamMember,
  transferLeadership,
} from '../services/team.service.js';

export const create = asyncHandler(async (req, res) => {
  const team = await createTeam(req.validated.body, req.user);
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Team created successfully',
    data: { team },
  });
});

export const getMine = asyncHandler(async (req, res) => {
  const teams = await getMyTeams(req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Your teams retrieved successfully',
    data: { teams },
  });
});

export const getById = asyncHandler(async (req, res) => {
  const team = await getTeamById(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Team retrieved successfully',
    data: { team },
  });
});

export const join = asyncHandler(async (req, res) => {
  const team = await joinTeamByInviteCode(req.validated.body.inviteCode, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Joined team successfully',
    data: { team },
  });
});

export const leave = asyncHandler(async (req, res) => {
  const result = await leaveTeam(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.disbanded
      ? 'Team disbanded as you were the last member'
      : 'You have left the team',
    data: result,
  });
});

export const lock = asyncHandler(async (req, res) => {
  const team = await lockTeam(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Team locked successfully',
    data: { team },
  });
});

export const transferLeader = asyncHandler(async (req, res) => {
  const team = await transferLeadership(
    req.validated.params.id,
    req.validated.body.newLeaderId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Team leadership transferred successfully',
    data: { team },
  });
});

export const removeMember = asyncHandler(async (req, res) => {
  const team = await removeTeamMember(
    req.validated.params.id,
    req.validated.params.userId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Member removed from team',
    data: { team },
  });
});

export const regenerateInvite = asyncHandler(async (req, res) => {
  const team = await regenerateInviteCode(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Invite code regenerated successfully',
    data: { team },
  });
});

export const listForHackathon = asyncHandler(async (req, res) => {
  const result = await listHackathonTeamsForOrganizer(
    req.validated.params.hackathonId,
    req.validated?.query || {},
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon teams retrieved successfully',
    data: result,
  });
});
