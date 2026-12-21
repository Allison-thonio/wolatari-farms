import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

export const productSchema = z.object({
  name: z.string().min(1),
  category: z.enum(['poultry', 'fish', 'eggs']),
  description: z.string().min(1),
  sort: z.number().int().nonnegative(),
  active: z.boolean().default(true),
  formats: z.array(z.string()).default([]),
  priceNgn: z.number().nonnegative().nullable().default(null),
  priceIsEstimate: z.boolean().default(false),
  image: fields.image().optional(),
  imageAlt: z.string().optional(),
})

const e164PhoneSchema = z
  .string()
  .regex(/^\+[1-9]\d{6,14}$/, 'Phone number must use E.164 format (for example +2349068766623)')

export const outletSchema = z.object({
  name: z.string().min(1),
  kind: z.enum(['farm', 'sales_outlet']),
  address: z.string().min(1),
  phoneE164: e164PhoneSchema,
  whatsappE164: e164PhoneSchema,
  sort: z.number().int().nonnegative().optional(),
  active: z.boolean().default(true),
  hoursNote: z.string().optional(),
})

export default defineConfig({
  collections: {
    products: defineCollection({
      label: 'Products',
      body: false,
      titleField: 'name',
      schema: productSchema,
    }),
    outlets: defineCollection({
      label: 'Outlets',
      body: false,
      titleField: 'name',
      schema: outletSchema,
    }),
  },
})
