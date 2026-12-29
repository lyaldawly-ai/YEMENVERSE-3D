import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateMediaAssetDto } from './dto/media-assets.dto';

@Injectable()
export class MediaAssetsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  findByLandmark(landmarkId: string) {
    return this.prisma.mediaAsset.findMany({
      where: { landmarkId },
      orderBy: [{ sceneOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async create(dto: CreateMediaAssetDto, actorId: string) {
    const landmark = await this.prisma.landmark.findUnique({ where: { id: dto.landmarkId } });
    if (!landmark) throw new BadRequestException('المعلم المحدد غير موجود.');

    const created = await this.prisma.mediaAsset.create({
      data: {
        landmarkId: dto.landmarkId,
        type: dto.type,
        title: dto.title.trim(),
        fileUrl: dto.fileUrl.trim(),
        mimeType: dto.mimeType?.trim(),
        fileSizeBytes: dto.fileSizeBytes,
        license: dto.license.trim(),
        authorCredit: dto.authorCredit?.trim(),
        isAuthorized: dto.isAuthorized ?? false,
        qualityLevel: dto.qualityLevel ?? 'standard',
        sceneOrder: dto.sceneOrder ?? 0,
        description: dto.description?.trim(),
      },
    });

    await this.auditLogs.log({
      actorId,
      action: 'MEDIA_ASSET_CREATED',
      entityType: 'MediaAsset',
      entityId: created.id,
      details: `إضافة وسائط (${created.type}) للمعلم ${landmark.nameAr}: ${created.title}`,
    });

    return created;
  }

  async toggleAuthorization(id: string, isAuthorized: boolean, actorId: string) {
    const existing = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('الوسائط غير موجودة.');

    const updated = await this.prisma.mediaAsset.update({
      where: { id },
      data: { isAuthorized },
    });

    await this.auditLogs.log({
      actorId,
      action: 'MEDIA_AUTH_UPDATED',
      entityType: 'MediaAsset',
      entityId: id,
      details: `تغيير حالة إذن العرض للوسائط ${existing.title} إلى: ${isAuthorized ? 'مصرّح' : 'غير مصرّح'}`,
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const existing = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('الوسائط غير موجودة.');

    await this.prisma.mediaAsset.delete({ where: { id } });
    await this.auditLogs.log({
      actorId,
      action: 'MEDIA_ASSET_DELETED',
      entityType: 'MediaAsset',
      entityId: id,
      details: `حذف وسائط: ${existing.title}`,
    });

    return { message: 'تم حذف الوسائط بنجاح.' };
  }
}
