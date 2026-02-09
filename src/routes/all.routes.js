import e from 'express';
import UserRoutes from './user.routes.js';
import MediaRoutes from './media.routes.js';
import CollectionRoutes from './collection.routes.js';
import ProductRoutes from './product.routes.js';

const Routes = e.Router();

Routes.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: "200 Server running"
    })
})
Routes.use('/api/v1/users', UserRoutes)
Routes.use('/api/v1/media', MediaRoutes)
Routes.use('/api/v1/collections', CollectionRoutes)
Routes.use('/api/v1/products', ProductRoutes)

export default Routes;