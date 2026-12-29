import { AiGuideController } from './ai-guide.controller';

describe('AiGuideController', () => {
  const mockPrisma: any = {
    landmark: {
      findMany: jest.fn(),
    },
  };

  let controller: AiGuideController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new AiGuideController(mockPrisma);
  });

  it('returns grounded answer with source when fact matches', async () => {
    mockPrisma.landmark.findMany.mockResolvedValue([
      {
        id: '1',
        nameAr: 'باب اليمن',
        isDateVerified: true,
        constructionYear: '1875م',
        historicalPeriod: 'العصر الإسلامي',
        facts: [
          {
            title: 'الدور التاريخي للبوابة',
            content: 'المدخل الجنوبي لسور صنعاء القديمة.',
            approximateDate: 'القرن 19م',
            sourceName: 'سجل اليونسكو #385',
          },
        ],
        hotspots: [],
      },
    ]);

    const result = await controller.ask({ landmarkId: '1', question: 'ما هو الدور التاريخي لباب اليمن؟' });
    expect(result.grounded).toBe(true);
    expect(result.sources).toEqual([{ name: 'سجل اليونسكو #385' }]);
    expect(result.answer).toContain('المدخل الجنوبي');
  });

  it('refuses to hallucinate when no reviewed fact matches', async () => {
    mockPrisma.landmark.findMany.mockResolvedValue([
      {
        id: '1',
        nameAr: 'باب اليمن',
        isDateVerified: false,
        constructionYear: null,
        facts: [],
        hotspots: [],
      },
    ]);

    const result = await controller.ask({ landmarkId: '1', question: 'ما هو سعر تذكرة السفر إلى القمر؟' });
    expect(result.grounded).toBe(false);
    expect(result.sources).toEqual([]);
  });
});
