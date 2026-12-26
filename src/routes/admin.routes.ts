import { Router } from "express";
import {
	authenticationMiddleware,
	authorizationMiddleware,
} from "../middleware";
import { ProductController } from "../controllers/product.controller";
import { productUpload } from "../middleware/upload.middleware";
import { createRouter } from "../utils/router";


const router = Router();

const productController = new ProductController()

router.post(
    "/products",
    authenticationMiddleware,
    authorizationMiddleware,
    productUpload.single("image"),
    productController.createProduct.bind(productController)
)

export default router;