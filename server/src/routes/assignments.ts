import { Router } from 'express';
import multer from 'multer';
import {
  createAssignment,
  getAssignments,
  getAssignment,
} from '../controllers/assignmentController';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
      'image/jpeg',
      'image/png',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: PDF, DOCX, TXT, JPG, PNG'));
    }
  },
});

router.post('/', upload.single('referenceFile'), createAssignment);
router.get('/', getAssignments);
router.get('/:id', getAssignment);

export default router;
