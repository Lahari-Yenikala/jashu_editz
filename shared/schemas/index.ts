import { z } from 'zod';

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(150),
    email: z.string().trim().email('Please enter a valid email address').max(255),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, 'Invalid reset token'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(150),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const aspectRatioEnum = z.enum(['9:16', '16:9', '1:1', '4:5', '4:3']);

export const createProjectSchema = z.object({
  projectName: z.string().trim().min(1, 'Project name is required').max(200),
  category: z.string().trim().max(100).optional().nullable(),
  aspectRatio: aspectRatioEnum.default('9:16'),
});

export const updateProjectSchema = z.object({
  projectName: z.string().trim().min(1, 'Project name cannot be empty').max(200).optional(),
  category: z.string().trim().max(100).optional().nullable(),
  aspectRatio: aspectRatioEnum.optional(),
  projectData: z.record(z.unknown()).optional(),
  thumbnailUrl: z.string().max(500).optional().nullable(),
});

export const aiRequestSchema = z.object({
  topic: z.string().trim().min(3, 'Please describe your video topic (at least 3 characters)').max(500),
  category: z.string().trim().max(100).default('General content'),
  tone: z.string().trim().max(100).default('Engaging'),
  platform: z.enum(['Instagram Reels', 'YouTube Shorts', 'TikTok', 'General']).default('Instagram Reels'),
  language: z.string().trim().max(60).default('English'),
  additionalInstructions: z.string().trim().max(500).optional().default(''),
  projectId: z.string().uuid().optional(),
});

export const exportRequestSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
  resolution: z.enum(['720p', '1080p']).default('1080p'),
  frameRate: z.union([z.literal(30), z.literal(60)]).default(30),
  outputFormat: z.literal('mp4').default('mp4'),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150),
  email: z.string().trim().email('Please enter a valid email address').max(255),
  phone: z.string().trim().max(30).optional().nullable(),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export const pricingPlanSchema = z.object({
  name: z.string().trim().min(1, 'Plan name is required').max(100),
  description: z.string().trim().max(1000).optional().nullable(),
  price: z.number().min(0, 'Price cannot be negative'),
  currency: z.string().trim().min(1).max(10).default('INR'),
  billingPeriod: z.string().trim().min(1, 'Billing period is required').max(30),
  features: z.array(z.string().trim().min(1)).default([]),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().default(0),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(['new', 'in_progress', 'resolved']),
});

export const createEditingOrderSchema = z.object({
  planId: z.string().uuid().optional().nullable(),
  planName: z.string().trim().min(1, 'Please select a plan').max(100),
  planPrice: z.number().min(0),
  videoCategory: z.string().trim().min(1, 'Video category is required').max(100),
  projectTitle: z.string().trim().min(2, 'Project title is required').max(200),
  projectDescription: z.string().trim().max(2000).optional().nullable(),
  editingInstructions: z
    .string()
    .trim()
    .min(5, 'Please provide editing instructions (at least 5 characters)')
    .max(4000),
  referenceLinks: z.string().trim().max(1000).optional().nullable(),
  additionalRequirements: z.string().trim().max(1000).optional().nullable(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'Order Submitted',
    'Awaiting Confirmation',
    'Editing in Progress',
    'Review Required',
    'Completed',
  ]),
  paymentStatus: z.enum(['Pending', 'Paid', 'Confirmed']).optional(),
});

export const createReviewSchema = z.object({
  customerName: z.string().trim().min(2, 'Name must be at least 2 characters').max(150),
  serviceCategory: z.string().trim().min(2, 'Service category is required').max(100),
  rating: z.number().int().min(1, 'Rating must be between 1 and 5').max(5),
  comment: z.string().trim().min(5, 'Review must be at least 5 characters').max(1500),
});
