import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { PublicationStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Public } from '../../common/decorators/auth.decorators';

export class RecognizeLandmarkDto {
  @IsOptional()
  @IsString()
  fileName?: string;

  @IsOptional()
  @IsString()
  hintText?: string;
}

@Controller('recognition')
export class RecognitionController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * FR-17 & FR-18: Matches an image/reference strictly against the supported published library.
   * Never claims automatic 3D reconstruction from a single photo.
   * Never reports confident match for an unknown landmark.
   */
  @Public()
  @Post('match')
  @HttpCode(HttpStatus.OK)
  async match(@Body() dto: RecognizeLandmarkDto) {
    const query = `${dto.fileName ?? ''} ${dto.hintText ?? ''}`
      .toLowerCase()
      .replace(/[_.-]+/g, ' ')
      .trim();

    const supported = await this.prisma.landmark.findMany({
      where: {
        status: PublicationStatus.PUBLISHED,
        isRecognitionReady: true,
      },
      include: {
        governorate: { select: { nameAr: true, slug: true } },
        mediaAssets: { where: { isAuthorized: true }, select: { type: true } },
      },
    });

    const scored = supported
      .map((lm) => {
        const terms = [
          lm.nameAr.toLowerCase(),
          (lm.nameEn ?? '').toLowerCase(),
          lm.slug.replace(/-/g, ' '),
          ...lm.recognitionKeywords.map((k) => k.toLowerCase()),
        ].filter(Boolean);

        let hits = 0;
        for (const term of terms) {
          if (query && query.includes(term)) {
            hits += 2;
          } else if (
            query &&
            term.split(/\s+/).some((w) => w.length >= 3 && query.includes(w))
          ) {
            hits += 1;
          }
        }

        const confidence = hits >= 3 ? 0.88 : hits === 2 ? 0.72 : hits === 1 ? 0.45 : 0;
        return {
          landmark: {
            id: lm.id,
            slug: lm.slug,
            nameAr: lm.nameAr,
            nameEn: lm.nameEn,
            governorate: lm.governorate,
            coverImageUrl: lm.coverImageUrl,
            has3D: lm.mediaAssets.some((m) => m.type === 'MODEL_3D'),
          },
          confidence,
        };
      })
      .filter((x) => x.confidence > 0)
      .sort((a, b) => b.confidence - a.confidence);

    if (scored.length > 0 && scored[0].confidence >= 0.7) {
      return {
        matched: true,
        confident: true,
        message: 'تم العثور على تطابق محتمل مع معلم مدعوم في مكتبة المنصة. (هذه مطابقة مرجعية وليست إنشاءً تلقائياً لمجسم 3D جديد.)',
        bestMatch: scored[0],
        suggestions: scored.slice(0, 3),
      };
    }

    return {
      matched: false,
      confident: false,
      message:
        'لم يتم التأكد من هوية المعلم في الصورة ضمن المكتبة المدعومة. يرجى اختيار المعلم يدوياً من الدليل أو تجربة صورة لمعلم مدعوم.',
      bestMatch: null,
      suggestions:
        scored.length > 0
          ? scored.slice(0, 3)
          : supported.slice(0, 3).map((lm) => ({
              landmark: {
                id: lm.id,
                slug: lm.slug,
                nameAr: lm.nameAr,
                nameEn: lm.nameEn,
                governorate: lm.governorate,
                coverImageUrl: lm.coverImageUrl,
                has3D: lm.mediaAssets.some((m) => m.type === 'MODEL_3D'),
              },
              confidence: 0,
            })),
    };
  }
}
