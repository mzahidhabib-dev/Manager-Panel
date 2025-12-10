// /utils/upload.util.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const makeUploader = (
  folderName,
  { fileField = 'image', maxSizeBytes = 5 * 1024 * 1024 } = {}
) => {
  const uploadsBase = path.join(process.cwd(), 'uploads');
  const uploadPath = path.join(uploadsBase, folderName);

  // Ensure folder exists
  if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    filename: (req, file, cb) => {
      const safeName = file.originalname.replace(/\s+/g, '_');
      const finalName = `${Date.now()}-${safeName}`;
      console.log(`🖼️ Uploading file: ${finalName} to ${uploadPath}`);
      cb(null, finalName);
    },
  });

  // ✅ Allow only these file extensions
  const allowedTypes = ['.jpg', '.jpeg', '.png', '.webp'];

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isAllowed = allowedTypes.includes(ext);

    if (isAllowed && file.mimetype.startsWith('image/')) {
      return cb(null, true);
    }

    console.warn(`🚫 Blocked upload: ${file.originalname} (${file.mimetype})`);
    return cb(
      new multer.MulterError(
        'LIMIT_UNEXPECTED_FILE',
        `Invalid file type. Only ${allowedTypes.join(', ')} are allowed.`
      )
    );
  };

  const uploader = multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSizeBytes },
  });

  // ✅ Wrap uploader to gracefully handle errors
  return (req, res, next) => {
    uploader.single(fileField)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        console.error('❌ Multer error:', err.message);
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload error',
        });
      } else if (err) {
        console.error('❌ Unexpected upload error:', err);
        return res.status(500).json({
          success: false,
          message: 'Unexpected error during file upload',
        });
      }
      next();
    });
  };
};

export default makeUploader;
