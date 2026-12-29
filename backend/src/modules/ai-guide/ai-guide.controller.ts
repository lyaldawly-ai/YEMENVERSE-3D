import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PublicationStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Public } from '../../common/decorators/auth.decorators';

export class AskGuideDto {
  @IsOptional()
  @IsString()
  landmarkId?: string;

  @IsString()
  @IsNotEmpty({ message: 'يرجى كتابة السؤال.' })
  question: string;
}

@Controller('ai-guide')
export class AiGuideController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Grounded Knowledge-Base Assistant (FR-19, FR-20).
   * Strictly answers ONLY from published, reviewed database facts and cites sources.
   * Never hallucinates or invents unverified historical dates.
   */
  @Public()
  @Post('ask')
  @HttpCode(HttpStatus.OK)
  async ask(@Body() dto: AskGuideDto) {
    const query = dto.question.trim().toLowerCase();
    const tokens = query
      .replace(/[؟?!.,،;:()]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    const landmarks = await this.prisma.landmark.findMany({
      where: {
        status: PublicationStatus.PUBLISHED,
        ...(dto.landmarkId ? { OR: [{ id: dto.landmarkId }, { slug: dto.landmarkId }] } : {}),
      },
      include: {
        governorate: true,
        facts: { where: { isVerified: true } },
        hotspots: true,
      },
    });

    if (landmarks.length === 0) {
      return {
        grounded: false,
        answer: 'عذراً، لا تتوفر لدي معلومات موثقة ومراجعة حول هذا المعلم حالياً.',
        sources: [],
      };
    }

    // Score facts and hotspots against query tokens
    type ScoredItem = {
      score: number;
      landmarkName: string;
      title: string;
      text: string;
      sourceName: string;
      dateInfo?: string | null;
    };

    const candidates: ScoredItem[] = [];

    for (const lm of landmarks) {
      // Handle explicit "date / age / year / built" questions strictly
      const askingDate =
        query.includes('تاريخ') ||
        query.includes('عمر') ||
        query.includes('متى') ||
        query.includes('بني') ||
        query.includes('بناء') ||
        query.includes('year') ||
        query.includes('when');

      if (askingDate) {
        if (lm.isDateVerified && lm.constructionYear) {
          candidates.push({
            score: 8,
            landmarkName: lm.nameAr,
            title: `تاريخ بناء ${lm.nameAr}`,
            text: `وفقاً للمعلومات المراجعة، يُقدّر تاريخ/فترة بناء «${lm.nameAr}» بـ: ${lm.constructionYear}.`,
            sourceName: lm.facts[0]?.sourceName || 'بطاقة المعلم المراجعة',
          });
        } else if (dto.landmarkId) {
          candidates.push({
            score: 6,
            landmarkName: lm.nameAr,
            title: `حالة توثيق تاريخ بناء ${lm.nameAr}`,
            text: `تاريخ البناء الدقيق لمعلم «${lm.nameAr}» غير موثق أو غير مؤكد في قاعدة المعرفة المراجعة حالياً، ولهذا لا يعرض النظام تاريخاً تخمينياً.${lm.historicalPeriod ? ` الفترة العامة المسجلة: ${lm.historicalPeriod}.` : ''}`,
            sourceName: 'قاعدة التحقق المرجعي في YEMENVERSE AI',
          });
        }
      }

      for (const fact of lm.facts) {
        const haystack = `${lm.nameAr} ${fact.title} ${fact.content} ${fact.approximateDate ?? ''} ${fact.sourceName}`.toLowerCase();
        const score = tokens.reduce((acc, tok) => acc + (haystack.includes(tok) ? 1 : 0), 0);
        if (score > 0) {
          candidates.push({
            score: score + (dto.landmarkId ? 1 : 0),
            landmarkName: lm.nameAr,
            title: fact.title,
            text: fact.content,
            sourceName: fact.sourceName,
            dateInfo: fact.approximateDate,
          });
        }
      }

      for (const hs of lm.hotspots) {
        const haystack = `${lm.nameAr} ${hs.title} ${hs.description} ${hs.sourceName}`.toLowerCase();
        const score = tokens.reduce((acc, tok) => acc + (haystack.includes(tok) ? 1 : 0), 0);
        if (score > 0) {
          candidates.push({
            score,
            landmarkName: lm.nameAr,
            title: hs.title,
            text: hs.description,
            sourceName: hs.sourceName,
          });
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const top = candidates.slice(0, 2);

    if (top.length === 0 || top[0].score < 1) {
      return {
        grounded: false,
        answer:
          'عذراً، لا توجد معلومة موثقة ومراجعة في قاعدة بيانات المنصة تجيب عن هذا السؤال. يلتزم المرشد الذكي بعدم اختلاق معلومات غير مسندة بمصدر.',
        sources: [],
      };
    }

    const answerLines = top.map(
      (item) => `• ${item.title} (${item.landmarkName}): ${item.text}`,
    );

    const sources = Array.from(
      new Set(top.map((item) => item.sourceName)),
    ).map((name) => ({ name }));

    return {
      grounded: true,
      answer: answerLines.join('\n\n'),
      sources,
    };
  }
}
