import { Controller, Get } from '@nestjs/common';
import { PublicationStatus, ReportStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Roles } from '../../common/decorators/auth.decorators';

@Controller('dashboard')
@Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stats')
  async getStats() {
    const [
      totalUsers,
      totalGovernorates,
      totalLandmarks,
      publishedLandmarks,
      pendingReviews,
      totalFacts,
      totalMediaAssets,
      totalHotspots,
      openReports,
      recentActivities,
      landmarksByGovernorate,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.governorate.count(),
      this.prisma.landmark.count(),
      this.prisma.landmark.count({ where: { status: PublicationStatus.PUBLISHED } }),
      this.prisma.landmark.count({ where: { status: PublicationStatus.PENDING_REVIEW } }),
      this.prisma.heritageFact.count(),
      this.prisma.mediaAsset.count(),
      this.prisma.modelHotspot.count(),
      this.prisma.report.count({ where: { status: ReportStatus.OPEN } }),
      this.prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { actor: { select: { fullName: true, role: true } } },
      }),
      this.prisma.governorate.findMany({
        select: {
          id: true,
          nameAr: true,
          _count: { select: { landmarks: true } },
        },
        orderBy: { nameAr: 'asc' },
      }),
    ]);

    return {
      totals: {
        users: totalUsers,
        governorates: totalGovernorates,
        landmarks: totalLandmarks,
        publishedLandmarks,
        pendingReviews,
        facts: totalFacts,
        mediaAssets: totalMediaAssets,
        hotspots: totalHotspots,
        openReports,
      },
      landmarksByGovernorate: landmarksByGovernorate.map((g) => ({
        id: g.id,
        nameAr: g.nameAr,
        count: g._count.landmarks,
      })),
      recentActivities,
    };
  }
}
