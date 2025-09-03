import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { ProductService } from '../services/product.service';
import { AuthRequest } from '../middlewares/auth';

const productService = new ProductService();

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.createProduct(req.body);
  
  res.status(201).json({
    success: true,
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const product = await productService.updateProduct(id, req.body);
  
  res.json({
    success: true,
    data: product,
  });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await productService.deleteProduct(id);
  
  res.json({
    success: true,
    data: result,
  });
});

export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const product = await productService.getProduct(id);
  
  res.json({
    success: true,
    data: product,
  });
});

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const result = await productService.getProducts(req.query as any);
  
  res.json({
    success: true,
    data: result,
  });
});

export const getProductStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await productService.getProductStats();
  
  res.json({
    success: true,
    data: stats,
  });
});