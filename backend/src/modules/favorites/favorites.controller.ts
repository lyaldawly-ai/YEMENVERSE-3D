import { Controller, Delete, Get, Param, Post, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  findMine(@CurrentUser('id') userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        landmark: {
          include: {
            governorate: { select: { id: true, nameAr: true, slug: true } },
            mediaAssets: { select: { id: true, type: true, isAuthorized: true } },
          },
        },
      },
    });
  }

  @Post(':landmarkId')
  async add(@Param('landmarkId') landmarkId: string, @CurrentUser('id') userId: string) {
    const landmark = await this.prisma.landmark.findUnique({ where: { id: landmarkId } });
    if (!landmark) throw new NotFoundException('المعلم غير موجود.');

    return this.prisma.favorite.upsert({
      where: { userId_landmarkId: { userId, landmarkId } },
      update: {},
      create: { userId, landmarkId },
    });
  }

  @Delete(':landmarkId')
  async remove(@Param('landmarkId') landmarkId: string, @CurrentUser('id') userId: string) {
    await this.prisma.favorite.deleteMany({
      where: { userId, landmarkId },
    });
    return { message: 'تمت إزالة المعلم من المفضلة.' };
  }
}
