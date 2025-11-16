import { Router } from 'express';
import {
  getPartnerships,
  getPartnership,
  createPartnership,
  updatePartnership,
  deletePartnership,
  getSchoolYears
} from '../controllers/partnershipController';
import { authenticate, requireDepartmentOrAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getPartnerships);
router.get('/school-years', getSchoolYears);
router.get('/:id', getPartnership);

router.use(requireDepartmentOrAdmin);

router.post('/', createPartnership);
router.put('/:id', updatePartnership);
router.delete('/:id', deletePartnership);

export default router;
