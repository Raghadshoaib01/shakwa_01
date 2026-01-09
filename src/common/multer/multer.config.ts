import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';

export const multerComplaintOptions = {
  fileFilter: (req, file, cb) => {
    const allowedExt = /jpg|jpeg|png|pdf|doc|docx/;
    const ext = extname(file.originalname).toLowerCase();

    if (!allowedExt.test(ext)) {
      return cb(
        new BadRequestException(
          'Only images and documents are allowed (jpg, jpeg, png, pdf, doc, docx)',
        ),
        false,
      );
    }

    cb(null, true);
  },

  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 5, // عدد الملفات 5 فقط
  },

  storage: diskStorage({
    destination: './uploads',
    filename: (req, file, cb) => {
      const uniqueName =
        Date.now() +
        '-' +
        Math.round(Math.random() * 1e9) +
        extname(file.originalname);
      cb(null, uniqueName);
    },
  }),
};
