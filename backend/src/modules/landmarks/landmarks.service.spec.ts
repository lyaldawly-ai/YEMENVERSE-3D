import { BadRequestException } from '@nestjs/common';
import { PublicationStatus } from '@prisma/client';
import { LandmarksService } from './landmarks.service';

describe('LandmarksService', () => {
  const mockPrisma: any = {
    landmark: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
  const mockAudit: any = { log: jest.fn() };

  let service: LandmarksService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LandmarksService(mockPrisma, mockAudit);
  });

  it('prevents bypassing admin review workflow via direct PATCH to PUBLISHED', async () => {
    mockPrisma.landmark.findUnique.mockResolvedValue({
      id: 'lm-1',
      status: PublicationStatus.DRAFT,
    });

    await expect(
      service.update('lm-1', { status: PublicationStatus.PUBLISHED }, 'editor-1'),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents submitting a landmark for review without any documented fact (FR-27)', async () => {
    mockPrisma.landmark.findUnique.mockResolvedValue({
      id: 'lm-1',
      nameAr: 'معلم تجريبي',
      facts: [],
    });

    await expect(service.submitForReview('lm-1', 'editor-1')).rejects.toThrow(BadRequestException);
  });
});
