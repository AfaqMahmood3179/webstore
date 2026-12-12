import { z } from 'zod';

export const cmsContentUpdateSchema = z.object({
  key: z.string().trim().min(1).max(64),
  title: z.string().trim().max(300).optional().or(z.literal('')),
  subtitle: z.string().trim().max(300).optional().or(z.literal('')),
  body: z.string().trim().max(8000).optional().or(z.literal('')),
  dataJson: z.string().trim().default('{}'),
  is_published: z.boolean().default(true),
});

export const storeSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(120),
  defaultRetailCurrency: z.string().trim().min(3).max(6),
  codEnabled: z.boolean(),
  b2bInquiriesEnabled: z.boolean(),
  rfqsEnabled: z.boolean(),
  notifyOnNewOrder: z.boolean(),
  notifyOnOrderStatus: z.boolean(),
  notifyOnInquiry: z.boolean(),
  notifyOnRfq: z.boolean(),
  notifyOnContact: z.boolean(),
});
