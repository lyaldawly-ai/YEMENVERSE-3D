import { RecognitionService } from './recognition.service';

describe('RecognitionService', () => {
  const mockPrisma: any = {
    landmark: { findMany: jest.fn() },
  };
  let service: RecognitionService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RecognitionService(mockPrisma);
  });

  it('matches a supported landmark when keywords match confidently', async () => {
    mockPrisma.landmark.findMany.mockResolvedValue([
      {
        id: '1',
        slug: 'bab-al-yaman',
        nameAr: 'باب اليمن',
        nameEn: 'Bab al-Yaman',
        coverImageUrl: '/images/bab-al-yaman.png',
        recognitionKeywords: ['باب اليمن', 'gate', 'sanaa'],
        governorate: { nameAr: 'صنعاء', slug: 'sanaa' },
        mediaAssets: [{ type: 'MODEL_3D' }],
      },
    ]);

    const res = await service.match({ fileName: 'bab-al-yaman.jpg', hintText: 'باب اليمن صنعاء' });
    expect(res.matched).toBe(true);
    expect(res.confident).toBe(true);
    expect(res.bestMatch?.landmark.slug).toBe('bab-al-yaman');
  });

  it('refuses confident match for an unknown image (FR-18)', async () => {
    mockPrisma.landmark.findMany.mockResolvedValue([
      {
        id: '1',
        slug: 'bab-al-yaman',
        nameAr: 'باب اليمن',
        nameEn: 'Bab al-Yaman',
        coverImageUrl: '/images/bab-al-yaman.png',
        recognitionKeywords: ['باب اليمن'],
        governorate: { nameAr: 'صنعاء', slug: 'sanaa' },
        mediaAssets: [],
      },
    ]);

    const res = await service.match({ fileName: 'random_cat_photo.png' });
    expect(res.matched).toBe(false);
    expect(res.confident).toBe(false);
    expect(res.bestMatch).toBeNull();
  });
});
