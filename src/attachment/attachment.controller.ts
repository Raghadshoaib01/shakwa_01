import { Controller, Post, Body, Get, Param, Delete, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { AttachmentService } from './attachment.service';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { extname } from 'path';

@Controller('attachments')
export class AttachmentController {
  constructor(private readonly attService: AttachmentService) {}

  @Post('upload')
@UseInterceptors(FileInterceptor('file', {
  storage: diskStorage({
    destination: './uploads',
    filename: (req, file, cb) => {
      const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + extname(file.originalname);
      cb(null, uniqueName);
    }
  }),
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
      return cb(new Error('Only image/pdf files are allowed'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
}))
uploadFile(
  @UploadedFile() file: Express.Multer.File,
  @Body('complaintId') complaintId: string
) {
  if (!file) throw new BadRequestException('File is required');
  if (!complaintId) throw new BadRequestException('complaintId is required');

  // نضمن أن جميع القيم string
  const dto = {
    filename: file.originalname,
    filepath: file.path,
    complaintId: complaintId.toString(),
  };

  return this.attService.createAttachment(dto);
}
///////////////////////////////////////////////////////

  @Get('complaint/:id')
  getByComplaint(@Param('id') complaintId: string) {
    return this.attService.getAttachmentsByComplaint(complaintId);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.attService.deleteAttachment(id);
  }
}
