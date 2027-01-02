// BookMyTurf/server/src/routes/discoveryRoutes.js
import { Router } from 'express';
import { searchTurfs, getTurfSlots } from '../controllers/discoveryController.js';

export const discoveryRoutes = Router();

discoveryRoutes.get('/', searchTurfs);
discoveryRoutes.get('/:id/slots', getTurfSlots);