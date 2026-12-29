import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LandmarkCategory, MediaType, Prisma, PublicationStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateLandmarkDto, UpdateLandmarkDto } from './dto/landmarks.dto';

@Injectable()
export class LandmarksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async findAll(params: {
    search?: string;
    governorate?: string;
    category?: LandmarkCategory;
    status?: PublicationStatus;
    includeAll?: boolean;
  }) {
    const where: Prisma.LandmarkWhereInput = {};

    if (!params.includeAll) {
      where.status = PublicationStatus.PUBLISHED;
    } else if (params.status) {
      where.status = params.status;
    }

    if (params.category) {
      where.category = params.category;
    }

    if (params.governorate) {
      where.governorate = {
        OR: [{ id: params.governorate }, { slug: params.governorate }],
      };
    }

    if (params.search && params.search.trim().length > 0) {
      const q = params.search.trim();
      where.OR = [
        { nameAr: { contains: q, mode: 'insensitive' } },
        { nameEn: { contains: q, mode: 'insensitive' } },
        { summary: { contains: q, mode: 'insensitive' } },
        { district: { contains: q, mode: 'insensitive' } },
      ];
    }

    const items = await this.prisma.landmark.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        governorate: { select: { id: true, slug: true, nameAr: true, nameEn: true } },
        mediaAssets: { select: { id: true, type: true, isAuthorized: true } },
        _count: { select: { facts: true, hotspots: true, mediaAssets: true, favorites: true } },
      },
    });

    return items.map((item) => this.attachCapabilities(item));
  }

  async findOne(identifier: string, includeUnpublished = false) {
    const landmark = await this.prisma.landmark.findFirst({
      where: {
        OR: [{ id: identifier }, { slug: identifier }],
        ...(includeUnpublished ? {} : { status: PublicationStatus.PUBLISHED }),
      },
      include: {
        governorate: true,
        facts: { orderBy: { createdAt: 'asc' } },
        mediaAssets: { orderBy: [{ sceneOrder: 'asc' }, { createdAt: 'asc' }] },
        hotspots: { orderBy: { createdAt: 'asc' } },
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: { reviewer: { select: { id: true, fullName: true, role: true } } },
        },
        createdBy: { select: { id: true, fullName: true, email: true } },
      },
    });

    if (!landmark) {
      throw new NotFoundException('المعلم غير موجود أو غير متاح للعرض العام.');
    }

    // Filter out unauthorized indoor tours on public endpoints (FR-11, NFR-09)
    const filteredMedia = includeUnpublished
      ? landmark.mediaAssets
      : landmark.mediaAssets.filter((m) => m.isAuthorized);

    return this.attachCapabilities({ ...landmark, mediaAssets: filteredMedia });
  }

  async create(dto: CreateLandmarkDto, actorId: string) {
    // Verify governorate exists
    const gov = await this.prisma.governorate.findUnique({ where: { id: dto.governorateId } });
    if (!gov) {
      throw new BadRequestException('المحافظة المحددة غير موجودة.');
    }

    // Enforce SRS rule: never show unverified date as verified
    const isDateVerified = Boolean(dto.constructionYear && dto.isDateVerified);

    const created = await this.prisma.landmark.create({
      data: {
        slug: dto.slug.trim().toLowerCase(),
        governorateId: dto.governorateId,
        nameAr: dto.nameAr.trim(),
        nameEn: dto.nameEn?.trim(),
        category: dto.category,
        district: dto.district?.trim(),
        summary: dto.summary.trim(),
        description: dto.description.trim(),
        locationDescription: dto.locationDescription.trim(),
        latitude: dto.latitude,
        longitude: dto.longitude,
        mapSource: dto.mapSource?.trim(),
        historicalPeriod: dto.historicalPeriod?.trim(),
        constructionYear: dto.constructionYear?.trim() || null,
        isDateVerified,
        coverImageUrl: dto.coverImageUrl?.trim(),
        recognitionKeywords: dto.recognitionKeywords ?? [],
        isRecognitionReady: dto.isRecognitionReady ?? false,
        hasIndoorTour: dto.hasIndoorTour ?? false,
        indoorTourAuthorized: dto.indoorTourAuthorized ?? false,
        status: PublicationStatus.DRAFT, // Always starts as DRAFT until reviewed (FR-27, FR-28)
        createdById: actorId,
      },
      include: { governorate: true },
    });

    await this.auditLogs.log({
      actorId,
      action: 'LANDMARK_CREATED',
      entityType: 'Landmark',
      entityId: created.id,
      details: `إضافة معلم جديد كمسودة: ${created.nameAr}`,
    });

    return created;
  }

  async update(id: string, dto: UpdateLandmarkDto, actorId: string) {
    const existing = await this.prisma.landmark.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('المعلم غير موجود.');

    // Content managers cannot directly bypass review to publish via PATCH (FR-28, FR-29)
    if (dto.status === PublicationStatus.PUBLISHED && existing.status !== PublicationStatus.PUBLISHED) {
      throw new BadRequestException('يجب نشر المعلم عبر مسار المراجعة الإدارية (/reviews) بعد التحقق من المصادر والحقوق.');
    }

    const updated = await this.prisma.landmark.update({
      where: { id },
      data: {
        governorateId: dto.governorateId,
        nameAr: dto.nameAr?.trim(),
        nameEn: dto.nameEn?.trim(),
        category: dto.category,
        district: dto.district?.trim(),
        summary: dto.summary?.trim(),
        description: dto.description?.trim(),
        locationDescription: dto.locationDescription?.trim(),
        latitude: dto.latitude,
        longitude: dto.longitude,
        mapSource: dto.mapSource?.trim(),
        historicalPeriod: dto.historicalPeriod?.trim(),
        constructionYear: dto.constructionYear !== undefined ? dto.constructionYear?.trim() || null : undefined,
        isDateVerified: dto.isDateVerified,
        coverImageUrl: dto.coverImageUrl?.trim(),
        recognitionKeywords: dto.recognitionKeywords,
        isRecognitionReady: dto.isRecognitionReady,
        hasIndoorTour: dto.hasIndoorTour,
        indoorTourAuthorized: dto.indoorTourAuthorized,
        status: dto.status,
      },
    });

    await this.auditLogs.log({
      actorId,
      action: 'LANDMARK_UPDATED',
      entityType: 'Landmark',
      entityId: id,
      details: `تحديث بيانات المعلم: ${updated.nameAr}`,
    });

    return updated;
  }

  async submitForReview(id: string, actorId: string) {
    const landmark = await this.prisma.landmark.findUnique({
      where: { id },
      include: { facts: true },
    });
    if (!landmark) throw new NotFoundException('المعلم غير موجود.');

    if (landmark.facts.length === 0) {
      throw new BadRequestException('لا يمكن إرسال المعلم للمراجعة قبل إضافة معلومة تاريخية موثقة بمصدر واحد على الأقل (FR-27).');
    }

    const updated = await this.prisma.landmark.update({
      where: { id },
      data: { status: PublicationStatus.PENDING_REVIEW, rejectionReason: null },
    });

    await this.auditLogs.log({
      actorId,
      action: 'LANDMARK_SUBMITTED_FOR_REVIEW',
      entityType: 'Landmark',
      entityId: id,
      details: `إرسال المعلم للمراجعة الإدارية: ${landmark.nameAr}`,
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const existing = await this.prisma.landmark.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('المعلم غير موجود.');

    await this.prisma.landmark.delete({ where: { id } });
    await this.auditLogs.log({
      actorId,
      action: 'LANDMARK_DELETED',
      entityType: 'Landmark',
      entityId: id,
      details: `حذف المعلم: ${existing.nameAr}`,
    });

    return { message: 'تم حذف المعلم بنجاح.' };
  }

  private attachCapabilities<
    T extends {
      hasIndoorTour: boolean;
      indoorTourAuthorized: boolean;
      mediaAssets: Array<{ type: MediaType; isAuthorized: boolean }>;
    },
  >(item: T) {
    const authorized = item.mediaAssets.filter((m) => m.isAuthorized);
    return {
      ...item,
      availableExperience: {
        hasPhotos: Boolean((item as any).coverImageUrl) || authorized.some((m) => m.type === MediaType.IMAGE),
        has3D: authorized.some((m) => m.type === MediaType.MODEL_3D),
        hasPanorama360: authorized.some((m) => m.type === MediaType.PANORAMA_360),
        hasIndoorTour:
          item.hasIndoorTour &&
          item.indoorTourAuthorized &&
          authorized.some((m) => m.type === MediaType.INDOOR_TOUR),
        hasAudio: authorized.some((m) => m.type === MediaType.AUDIO),
      },
    };
  }
}
