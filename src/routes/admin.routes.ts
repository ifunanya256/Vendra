import { Router } from "express";
import { authenticationMiddleware, authorizationMiddleware } from "../middleware";
import { ProductController } from "../controllers/product.controller";
import { productUpload } from "../middleware/upload.middleware";
import { validateBody } from "../middleware/vailidation.middleware";
import { createRouter } from "../utils/router";
import { createProductDTO } from "../dto/product.dto";


const router = Router();

const productController = new ProductController()

router.post(
    "/products",
    productUpload.single("image"),
    validateBody(createProductDTO),
    authenticationMiddleware,
    authorizationMiddleware,
    productController.createProduct.bind(productController)
)

export default router;