import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../middlewares/auth';

const authService = new AuthService();

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  
  res.status(201).json({
    success: true,
    data: result,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  console.log('[DEBUG] Login attempt:', { email, passwordLength: password?.length });
  
  if (!email || !password) {
    console.log('[DEBUG] Missing email or password');
    res.status(400).json({
      success: false,
      error: 'Email and password are required',
    });
    return;
  }
  
  const result = await authService.login(email, password);
  
  res.json({
    success: true,
    data: result,
  });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  const result = await authService.refreshToken(refreshToken);
  
  res.json({
    success: true,
    data: result,
  });
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.query;
  const result = await authService.verifyEmail(token as string);
  
  res.json({
    success: true,
    data: result,
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const result = await authService.forgotPassword(email);
  
  res.json({
    success: true,
    data: result,
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;
  const result = await authService.resetPassword(token, password);
  
  res.json({
    success: true,
    data: result,
  });
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const result = await authService.changePassword(req.user!.id, currentPassword, newPassword);
  
  res.json({
    success: true,
    data: result,
  });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await authService.updateProfile(req.user!.id, req.body);
  
  res.json({
    success: true,
    data: result,
  });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json({
    success: true,
    data: req.user,
  });
});