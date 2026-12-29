import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateHeritageFactDto, UpdateHeritageFactDto } from './dto/heritage-facts.dto';

@Injectable()
export class HeritageFactsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  findByLandmark(landmarkId: string) {
    return this.prisma.heritageFact.findMany({
      where: { landmarkId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(dto: CreateHeritageFactDto, actorId: string) {
    const landmark = await this.prisma.landmark.findUnique({ where: { id: dto.landmarkId } });
    if (!landmark) throw new BadRequestException('المعلم المحدد غير موجود.');

    const created = await this.prisma.heritageFact.create({
      data: {
        landmarkId: dto.landmarkId,
        title: dto.title.trim(),
        content: dto.content.trim(),
        approximateDate: dto.approximateDate?.trim(),
        isVerified: dto.isVerified ?? true,
        sourceName: dto.sourceName.trim(),
        sourceUrl: dto.sourceUrl?.trim(),
      },
    });

    await this.auditLogs.log({
      actorId,
      action: 'FACT_CREATED',
      entityType: 'HeritageFact',
      entityId: created.id,
      details: `إضافة معلومة تاريخية للمعلم ${landmark.nameAr}: ${created.title}`,
    });

    return created;
  }

  async update(id: string, dto: UpdateHeritageFactDto, actorId: string) {
    const existing = await this.prisma.heritageFact.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('المعلومة التاريخية غير موجودة.');

    const updated = await this.prisma.heritageFact.update({
      where: { id },
      data: dto,
    });

    await this.auditLogs.log({
      actorId,
      action: 'FACT_UPDATED',
      entityType: 'HeritageFact',
      entityId: id,
      details: `تعديل معلومة تاريخية: ${updated.title}`,
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const existing = await this.prisma.heritageFact.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('المعلومة التاريخية غير موجودة.');

    await this.prisma.heritageFact.delete({ where: { id } });
    await this.auditLogs.log({
      actorId,
      action: 'FACT_DELETED',
      entityType: 'HeritageFact',
      entityId: id,
      details: `حذف معلومة تاريخية: ${existing.title}`,
    });

    return { message: 'تم حذف المعلومة التاريخية.' };
  }
}
