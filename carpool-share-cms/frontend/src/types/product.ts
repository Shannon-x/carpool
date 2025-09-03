export enum ProductCategory {
  STREAMING = 'streaming',
  SOFTWARE = 'software',
  CLOUD_SERVICE = 'cloud_service',
  EDUCATION = 'education',
  GAMING = 'gaming',
  OTHER = 'other',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  SEMI_ANNUALLY = 'semi_annually',
  ANNUALLY = 'annually',
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  category: ProductCategory;
  originalPrice: number;
  billingCycle: BillingCycle;
  officialUrl?: string;
  maxSeats: number;
  isActive: boolean;
  features?: string[];
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}