import e from 'express';
import { addProduct, deleteProduct, getAllProduct, getProduct, updateProduct } from '../controller/product.controller.js';

const ProductRoutes = e.Router();

ProductRoutes.post('/', addProduct);
ProductRoutes.get('/', getAllProduct);
ProductRoutes.get('/:slug', getProduct);
ProductRoutes.patch('/:id', updateProduct);
ProductRoutes.delete('/:id', deleteProduct);

export default ProductRoutes;