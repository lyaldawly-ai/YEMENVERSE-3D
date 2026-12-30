import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateHotspotDto } from './dto/hotspots.dto';

@Injectable()
export class HotspotsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  findByLandmark(landmarkId: string) {
    return this.prisma.modelHotspot.findMany({
      where: { landmarkId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(dto: CreateHotspotDto, actorId: string) {
    const landmark = await this.prisma.landmark.findUnique({ where: { id: dto.landmarkId } });
    if (!landmark) {
      throw new BadRequestException('المعلم المحدد غير موجود.');
    }

    const created = await this.prisma.modelHotspot.create({
      data: {
        landmarkId: dto.landmarkId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        sourceName: dto.sourceName.trim(),
        posX: dto.posX,
        posY: dto.posY,
        posZ: dto.posZ,
      },
    });

    await this.auditLogs.log({
      actorId,
      action: 'HOTSPOT_CREATED',
      entityType: 'ModelHotspot',
      entityId: created.id,
      details: `إضافة نقطة تفاعلية للمعلم ${landmark.nameAr}: ${created.title}`,
    });

    return created;
  }

  async remove(id: string, actorId: string) {
    const existing = await this.prisma.modelHotspot.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('النقطة التفاعلية غير موجودة.');
    }

    await this.prisma.modelHotspot.delete({ where: { id } });
    await this.auditLogs.log({
      actorId,
      action: 'HOTSPOT_DELETED',
      entityType: 'ModelHotspot',
      entityId: id,
      details: `حذف نقطة تفاعلية: ${existing.title}`,
    });

    return { message: 'تم حذف النقطة التفاعلية بنجاح.' };
  }
}
