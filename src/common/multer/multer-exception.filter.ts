import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { MulterError } from 'multer';

@Catch(MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: MulterError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let message = 'Upload error';

    if (exception.code === 'LIMIT_FILE_SIZE') {
      message = 'File size exceeds the 5MB limit';
    }

    if (exception.code === 'LIMIT_FILE_COUNT') {
      message = 'You can upload up to 5 files only';
    }

    return response.status(400).json({
      statusCode: 400,
      error: 'Bad Request',
      message,
    });
  }
}
