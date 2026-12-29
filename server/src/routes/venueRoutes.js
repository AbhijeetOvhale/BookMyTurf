// BookMyTurf/server/src/routes/venueRoutes.js
import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { requireVerifiedOrg } from '../middlewares/tenantScope.js';
import { validate } from '../middlewares/validate.js';
import { venueSchema, courtSchema } from '../validators/venueSchemas.js';
import { USER_ROLES } from '../constants/roles.js';
import {
  listVenues, createVenue, updateVenue, createCourt, updateCourt,
} from '../controllers/venueController.js';

export const venueRoutes = Router();

venueRoutes.use(authenticate, authorize(USER_ROLES.TURF_OWNER), requireVerifiedOrg);
venueRoutes.get('/', listVenues);
venueRoutes.post('/', validate(venueSchema), createVenue);
venueRoutes.put('/courts/:id', validate(courtSchema), updateCourt);
venueRoutes.put('/:id', validate(venueSchema), updateVenue);
venueRoutes.post('/:id/courts', validate(courtSchema), createCourt);