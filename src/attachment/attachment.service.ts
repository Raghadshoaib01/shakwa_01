import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attachment } from './entities/attachment.entity';
import { Complaint } from 'src/complaint/entities/complaint.entity';
import { CreateAttachmentDto } from './dto/create-attachment.dto';

@Injectable()
export class AttachmentService {
  constructor(
    @InjectRepository(Attachment)
    private readonly attRepo: Repository<Attachment>,

    @InjectRepository(Complaint)
    private readonly compRepo: Repository<Complaint>,
    
  ) {}

  async createAttachment(dto: CreateAttachmentDto) {
    const complaint = await this.compRepo.findOne({ where: { id: dto.complaintId } });
    if (!complaint) throw new NotFoundException('Complaint not found');

    const attachment = this.attRepo.create({
      filename: dto.filename,
      filepath: dto.filepath,
      complaint,
    });

    return this.attRepo.save(attachment);
  }

  async getAttachmentsByComplaint(complaintId: string) {
    return this.attRepo.find({
      where: { complaint: { id: complaintId } },
    });
  }

  async deleteAttachment(id: string) {
    const att = await this.attRepo.findOne({ where: { id } });
    if (!att) throw new NotFoundException('Attachment not found');

    await this.attRepo.remove(att);
    return { message: 'Attachment deleted successfully' };
  }
}
