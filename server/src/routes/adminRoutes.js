// BookMyTurf/server/src/routes/adminRoutes.js
import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { USER_ROLES } from '../constants/roles.js';
import {
  listOrganizations, updateOrganizationStatus, listUsers, updateUserStatus,
} from '../controllers/adminController.js';

export const adminRoutes = Router();

adminRoutes.use(authenticate, authorize(USER_ROLES.SUPER_ADMIN));
adminRoutes.get('/organizations', listOrganizations);
adminRoutes.patch('/organizations/:id', updateOrganizationStatus);
adminRoutes.get('/users', listUsers);
adminRoutes.patch('/users/:id', updateUserStatus);