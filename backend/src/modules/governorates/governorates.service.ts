import { Injectable, NotFoundException } from '@nestjs/common';
import { PublicationStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateGovernorateDto, UpdateGovernorateDto } from './dto/governorates.dto';

@Injectable()
export class GovernoratesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async findAll(includeUnpublished = false) {
    return this.prisma.governorate.findMany({
      orderBy: { nameAr: 'asc' },
      include: {
        _count: {
          select: {
            landmarks: includeUnpublished
              ? true
              : { where: { status: PublicationStatus.PUBLISHED } },
          },
        },
      },
    });
  }

  async findBySlugOrId(identifier: string, includeUnpublished = false) {
    const gov = await this.prisma.governorate.findFirst({
      where: {
        OR: [{ id: identifier }, { slug: identifier }],
      },
      include: {
        landmarks: {
          where: includeUnpublished ? {} : { status: PublicationStatus.PUBLISHED },
          orderBy: { createdAt: 'desc' },
          include: {
            mediaAssets: true,
            _count: { select: { facts: true, hotspots: true, mediaAssets: true } },
          },
        },
      },
    });
    if (!gov) {
      throw new NotFoundException('المحافظة غير موجودة.');
    }
    return gov;
  }

  async create(dto: CreateGovernorateDto, actorId: string) {
    const created = await this.prisma.governorate.create({
      data: {
        slug: dto.slug.trim().toLowerCase(),
        nameAr: dto.nameAr.trim(),
        nameEn: dto.nameEn?.trim(),
        description: dto.description.trim(),
        imageUrl: dto.imageUrl?.trim(),
      },
    });

    await this.auditLogs.log({
      actorId,
      action: 'GOVERNORATE_CREATED',
      entityType: 'Governorate',
      entityId: created.id,
      details: `إضافة محافظة: ${created.nameAr}`,
    });

    return created;
  }

  async update(id: string, dto: UpdateGovernorateDto, actorId: string) {
    await this.findBySlugOrId(id, true);
    const updated = await this.prisma.governorate.update({
      where: { id },
      data: {
        nameAr: dto.nameAr?.trim(),
        nameEn: dto.nameEn?.trim(),
        description: dto.description?.trim(),
        imageUrl: dto.imageUrl?.trim(),
      },
    });

    await this.auditLogs.log({
      actorId,
      action: 'GOVERNORATE_UPDATED',
      entityType: 'Governorate',
      entityId: id,
      details: `تعديل محافظة: ${updated.nameAr}`,
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const existing = await this.prisma.governorate.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('المحافظة غير موجودة.');

    await this.prisma.governorate.delete({ where: { id } });
    await this.auditLogs.log({
      actorId,
      action: 'GOVERNORATE_DELETED',
      entityType: 'Governorate',
      entityId: id,
      details: `حذف محافظة: ${existing.nameAr}`,
    });

    return { message: 'تم حذف المحافظة بنجاح.' };
  }
}
