import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Public, Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateHotspotDto } from './dto/hotspots.dto';
import { HotspotsService } from './hotspots.service';

@Controller('hotspots')
export class HotspotsController {
  constructor(private readonly hotspotsService: HotspotsService) {}

  @Public()
  @Get('landmark/:landmarkId')
  findByLandmark(@Param('landmarkId') landmarkId: string) {
    return this.hotspotsService.findByLandmark(landmarkId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateHotspotDto, @CurrentUser('id') actorId: string) {
    return this.hotspotsService.create(dto, actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.hotspotsService.remove(id, actorId);
  }
}
