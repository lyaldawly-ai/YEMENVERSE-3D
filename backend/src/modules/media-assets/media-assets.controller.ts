import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { MediaAssetsService } from './media-assets.service';
import { CreateMediaAssetDto } from './dto/media-assets.dto';
import { Public, Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('media-assets')
export class MediaAssetsController {
  constructor(private readonly service: MediaAssetsService) {}

  @Public()
  @Get('landmark/:landmarkId')
  findByLandmark(@Param('landmarkId') landmarkId: string) {
    return this.service.findByLandmark(landmarkId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateMediaAssetDto, @CurrentUser('id') actorId: string) {
    return this.service.create(dto, actorId);
  }

  @Roles(UserRole.ADMIN)
  @Patch(':id/authorize')
  toggleAuthorization(
    @Param('id') id: string,
    @Body('isAuthorized') isAuthorized: boolean,
    @CurrentUser('id') actorId: string,
  ) {
    return this.service.toggleAuthorization(id, Boolean(isAuthorized), actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.service.remove(id, actorId);
  }
}
