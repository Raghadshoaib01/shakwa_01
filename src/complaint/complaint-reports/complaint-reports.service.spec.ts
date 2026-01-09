import { Test, TestingModule } from '@nestjs/testing';
import { ComplaintReportsService } from './complaint-reports.service';

describe('ComplaintReportsService', () => {
  let service: ComplaintReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ComplaintReportsService],
    }).compile();

    service = module.get<ComplaintReportsService>(ComplaintReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
