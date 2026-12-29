import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ReviewDecision, PublicationStatus } from '@prisma/client';
import { ReviewsService } from './reviews.service';

describe('ReviewsService', () => {
  const mockPrisma: any = {
    landmark: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    contentReview: {
      create: jest.fn(),
    },
    $transaction: jest.fn(async (ops: any[]) => Promise.all(ops)),
  };
  const mockAudit: any = { log: jest.fn() };

  let service: ReviewsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ReviewsService(mockPrisma, mockAudit);
  });

  it('throws NotFoundException when landmark does not exist', async () => {
    mockPrisma.landmark.findUnique.mockResolvedValue(null);
    await expect(
      service.reviewLandmark(
        { landmarkId: 'missing', decision: ReviewDecision.APPROVED, reason: 'ok' },
        'admin-1',
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('blocks publishing a landmark that has zero verified sources (FR-27)', async () => {
    mockPrisma.landmark.findUnique.mockResolvedValue({
      id: 'lm-1',
      nameAr: 'معلم بدون مصدر',
      facts: [],
    });

    await expect(
      service.reviewLandmark(
        { landmarkId: 'lm-1', decision: ReviewDecision.APPROVED, reason: 'try publish' },
        'admin-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('approves landmark with verified sources and logs audit trail', async () => {
    mockPrisma.landmark.findUnique.mockResolvedValue({
      id: 'lm-2',
      nameAr: 'حبابة',
      facts: [{ id: 'f1', sourceName: 'مرجع معتمد' }],
    });
    mockPrisma.contentReview.create.mockResolvedValue({
      id: 'rev-1',
      decision: ReviewDecision.APPROVED,
    });
    mockPrisma.landmark.update.mockResolvedValue({
      id: 'lm-2',
      status: PublicationStatus.PUBLISHED,
    });

    const result = await service.reviewLandmark(
      { landmarkId: 'lm-2', decision: ReviewDecision.APPROVED, reason: 'تم التحقق' },
      'admin-1',
    );

    expect(result.decision).toBe(ReviewDecision.APPROVED);
    expect(mockAudit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'CONTENT_APPROVED', actorId: 'admin-1' }),
    );
  });
});
