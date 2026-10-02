import express from 'express';
import multer from 'multer';
import { protect, adminOnly } from '../middleware/auth.js';
import * as uploadController from '../controllers/uploadController.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.use(protect);
router.use(adminOnly);

router.post('/', upload.single('file'), uploadController.uploadImage);

export default router;
