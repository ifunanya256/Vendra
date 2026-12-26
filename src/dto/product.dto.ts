import { z } from "zod";

export const createProductDTO = z.object({
	name: z.string().min(1).max(150),
	description: z.string().optional(),
	imageUrl: z.string().optional(),
	price: z.coerce.number().int().positive(),
	stock: z.coerce.number().int().nonnegative().default(0),
});

export type CreateProductDTO = z.infer<typeof createProductDTO>;