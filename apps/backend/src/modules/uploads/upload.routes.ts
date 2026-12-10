import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { imageUpload } from '../../middleware/upload.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

router.post('/image', authenticate, imageUpload.single('image'), (req, res) => {
  if (!req.file) {
    throw new AppError('No image file provided', 400, 'FILE_REQUIRED');
  }

  return sendSuccess(
    res,
    {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
    },
    'Image uploaded successfully',
    201
  );
});

export default router;
