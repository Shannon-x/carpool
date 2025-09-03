import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { CarpoolService } from '../services/carpool.service';
import { AuthRequest } from '../middlewares/auth';
import { logger } from '../utils/logger';

const carpoolService = new CarpoolService();

export const createCarpool = asyncHandler(async (req: AuthRequest, res: Response) => {
  logger.info('Creating carpool', req);
  const carpool = await carpoolService.createCarpool(req.user!.id, req.body);
  
  res.status(201).success(carpool);
});

export const updateCarpool = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  logger.info(`Updating carpool ${id}`, req);
  const carpool = await carpoolService.updateCarpool(id, req.user!.id, req.body);
  
  res.success(carpool);
});

export const joinCarpool = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  logger.info(`User joining carpool ${id}`, req);
  const result = await carpoolService.joinCarpool(id, req.user!.id, req.body);
  
  res.success(result);
});

export const leaveCarpool = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  logger.info(`User leaving carpool ${id}`, req);
  const result = await carpoolService.leaveCarpool(id, req.user!.id);
  
  res.success(result);
});

export const getCarpoolDetails = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  logger.info(`Fetching carpool details for ${id}`, req);
  const carpool = await carpoolService.getCarpoolDetails(id);
  
  res.success(carpool);
});

export const getCarpools = asyncHandler(async (req: AuthRequest | Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const isPublicAccess = req.query.publicAccess === 'true';
  
  logger.info(`Fetching carpools (public: ${isPublicAccess})`, req);
  
  const result = await carpoolService.getCarpools(req.query, userId, isPublicAccess);
  
  res.paginate(result.carpools || [], result.pagination);
});

export const getUserCarpools = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { role } = req.query;
  logger.info(`Fetching user carpools (role: ${role})`, req);
  
  const carpools = await carpoolService.getUserCarpools(
    req.user!.id,
    role as 'creator' | 'participant' | 'all'
  );
  
  res.success(carpools);
});

export const removeParticipant = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id, participantId } = req.params;
  logger.info(`Removing participant ${participantId} from carpool ${id}`, req);
  const result = await carpoolService.removeParticipant(id, participantId, req.user!.id);
  
  res.success(result);
});