import e from 'express';
import { addMedia, deleteMedia, getAllMedia } from '../controller/media.controller.js';
import { upload } from '../middleware/multer.middleware.js';

const MediaRoutes = e.Router();

MediaRoutes.get('/', getAllMedia)
MediaRoutes.post('/', upload.array('files', 10), addMedia)
MediaRoutes.delete('/:id', deleteMedia)

export default MediaRoutes;