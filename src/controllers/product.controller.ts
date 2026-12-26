import { Response, Request } from "express";
import { db } from "../config/db";
import { userTable } from "../db/schema";
import { and, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { createProductDTO, CreateProductDTO } from "../dto/product.dto";
import { productsTable } from "../db/schema";
import { PRODUCT_UPLOAD } from "../middleware/upload.middleware";

export class ProductController {
  async createProduct(req: Request, res: Response) {
    try {
      // get the user
      const userRequest = req.user;

      // get file
      const file = req.file;

      // get product details
      const product = req.body as CreateProductDTO

      // validate the user
      if (!userRequest) {
        throw AppError.forbidden({
          message: "Forbidden",
        });
      }

      const [user] = await db
        .select()
        .from(userTable)
        .where(
          and(eq(userTable.id, userRequest.id), eq(userTable.role, "admin")),
        );

      if (!user) {
        throw AppError.notFound({
          message: "admin not found",
        });
      }

    //   create product
      let filePath;

if (file) {
	const filename = file.filename;
	filePath = `${PRODUCT_UPLOAD}/${filename}`;
}  

      const [createdProduct] = await db
        .insert(productsTable)
        .values({
          name: product.name,
          description: product.description,
          imageUrl: filePath,
          price: product.price,
          stock: product.stock,
        })
        .returning();

      return {
        message: "Product Created Successfully",
        data: createdProduct,
    };

    } catch (error) {
      console.log({ error });

      if (error instanceof AppError) {
        throw error;
      }

      throw AppError.internalServerError({
        message: "something went wrong",
      });
    }
  }
}
