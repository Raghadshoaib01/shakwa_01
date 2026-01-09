import { Test, TestingModule } from '@nestjs/testing';
import { ComplaintReportsController } from './complaint-reports.controller';

describe('ComplaintReportsController', () => {
  let controller: ComplaintReportsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ComplaintReportsController],
    }).compile();

    controller = module.get<ComplaintReportsController>(ComplaintReportsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
