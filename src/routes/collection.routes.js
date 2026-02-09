import e from 'express';
import { addCollection, deleteCollection, getCollection, getCollectionBySlug, updateCollection } from '../controller/collection.controller.js';

const CollectionRoutes = e.Router();

CollectionRoutes.post('/', addCollection)
CollectionRoutes.get('/', getCollection)
CollectionRoutes.get('/:slug', getCollectionBySlug)
CollectionRoutes.patch('/:id', updateCollection)
CollectionRoutes.delete('/:id', deleteCollection)

export default CollectionRoutes;