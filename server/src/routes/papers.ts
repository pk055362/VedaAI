import { Router } from 'express';
import { getPaper, getPaperByAssignment } from '../controllers/paperController';

const router = Router();

router.get('/assignment/:assignmentId', getPaperByAssignment);
router.get('/:id', getPaper);

export default router;
