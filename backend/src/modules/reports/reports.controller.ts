import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateReportDto, UpdateReportStatusDto } from './dto/reports.dto';

@Controller('reports')
export class ReportsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  @Post()
  async create(@Body() dto: CreateReportDto, @CurrentUser('id') userId: string) {
    const landmark = await this.prisma.landmark.findUnique({ where: { id: dto.landmarkId } });
    if (!landmark) throw new BadRequestException('المعلم المحدد غير موجود.');

    const created = await this.prisma.report.create({
      data: {
        landmarkId: dto.landmarkId,
        reporterId: userId,
        type: dto.type,
        description: dto.description.trim(),
      },
    });

    await this.auditLogs.log({
      actorId: userId,
      action: 'REPORT_CREATED',
      entityType: 'Report',
      entityId: created.id,
      details: `إرسال بلاغ (${dto.type}) حول المعلم: ${landmark.nameAr}`,
    });

    return created;
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Get()
  findAll() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        landmark: { select: { id: true, nameAr: true, slug: true } },
        reporter: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  @Roles(UserRole.ADMIN)
  @Patch(':id')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReportStatusDto,
    @CurrentUser('id') actorId: string,
  ) {
    const existing = await this.prisma.report.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('البلاغ غير موجود.');

    const updated = await this.prisma.report.update({
      where: { id },
      data: { status: dto.status, resolution: dto.resolution?.trim() },
    });

    await this.auditLogs.log({
      actorId,
      action: 'REPORT_STATUS_UPDATED',
      entityType: 'Report',
      entityId: id,
      details: `تحديث حالة البلاغ إلى ${dto.status}`,
    });

    return updated;
  }
}
