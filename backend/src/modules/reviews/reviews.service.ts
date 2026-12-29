import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PublicationStatus, ReviewDecision } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateReviewDto } from './dto/reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  findAll() {
    return this.prisma.contentReview.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        landmark: {
          select: { id: true, nameAr: true, slug: true, status: true, governorate: { select: { nameAr: true } } },
        },
        reviewer: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  findPendingLandmarks() {
    return this.prisma.landmark.findMany({
      where: { status: PublicationStatus.PENDING_REVIEW },
      orderBy: { updatedAt: 'desc' },
      include: {
        governorate: { select: { id: true, nameAr: true } },
        facts: true,
        mediaAssets: true,
        createdBy: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async reviewLandmark(dto: CreateReviewDto, reviewerId: string) {
    const landmark = await this.prisma.landmark.findUnique({
      where: { id: dto.landmarkId },
      include: { facts: true },
    });

    if (!landmark) throw new NotFoundException('المعلم غير موجود.');

    // FR-27: Cannot approve/publish if mandatory sources are missing
    if (dto.decision === ReviewDecision.APPROVED && landmark.facts.length === 0) {
      throw new BadRequestException('لا يمكن اعتماد النشر دون وجود معلومات تاريخية موثقة بمصادر معتمدة (FR-27).');
    }

    const newStatus =
      dto.decision === ReviewDecision.APPROVED
        ? PublicationStatus.PUBLISHED
        : PublicationStatus.REJECTED;

    const [review] = await this.prisma.$transaction([
      this.prisma.contentReview.create({
        data: {
          landmarkId: dto.landmarkId,
          reviewerId,
          decision: dto.decision,
          reason: dto.reason.trim(),
          references: dto.references?.trim(),
        },
        include: {
          landmark: { select: { id: true, nameAr: true, status: true } },
          reviewer: { select: { id: true, fullName: true } },
        },
      }),
      this.prisma.landmark.update({
        where: { id: dto.landmarkId },
        data: {
          status: newStatus,
          rejectionReason: dto.decision === ReviewDecision.REJECTED ? dto.reason.trim() : null,
        },
      }),
    ]);

    await this.auditLogs.log({
      actorId: reviewerId,
      action: dto.decision === ReviewDecision.APPROVED ? 'CONTENT_APPROVED' : 'CONTENT_REJECTED',
      entityType: 'Landmark',
      entityId: dto.landmarkId,
      details: `${dto.decision === ReviewDecision.APPROVED ? 'اعتماد نشر' : 'رفض نشر'} المعلم ${landmark.nameAr}: ${dto.reason.trim()}`,
    });

    return review;
  }
}
