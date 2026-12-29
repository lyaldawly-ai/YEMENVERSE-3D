import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { LandmarkCategory, PublicationStatus, UserRole } from '@prisma/client';
import { LandmarksService } from './landmarks.service';
import { CreateLandmarkDto, UpdateLandmarkDto } from './dto/landmarks.dto';
import { Public, Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('landmarks')
export class LandmarksController {
  constructor(private readonly landmarksService: LandmarksService) {}

  @Public()
  @Get()
  findPublished(
    @Query('search') search?: string,
    @Query('governorate') governorate?: string,
    @Query('category') category?: LandmarkCategory,
  ) {
    return this.landmarksService.findAll({
      search,
      governorate,
      category,
      includeAll: false,
    });
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Get('admin/all')
  findAllForAdmin(
    @Query('search') search?: string,
    @Query('governorate') governorate?: string,
    @Query('category') category?: LandmarkCategory,
    @Query('status') status?: PublicationStatus,
  ) {
    return this.landmarksService.findAll({
      search,
      governorate,
      category,
      status,
      includeAll: true,
    });
  }

  @Public()
  @Get(':identifier')
  findOne(
    @Param('identifier') identifier: string,
    @Query('preview') preview?: string,
  ) {
    return this.landmarksService.findOne(identifier, false);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Get('admin/:identifier')
  findOneAdmin(@Param('identifier') identifier: string) {
    return this.landmarksService.findOne(identifier, true);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateLandmarkDto, @CurrentUser('id') actorId: string) {
    return this.landmarksService.create(dto, actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateLandmarkDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.landmarksService.update(id, dto, actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Post(':id/submit-review')
  submitForReview(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.landmarksService.submitForReview(id, actorId);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.landmarksService.remove(id, actorId);
  }
}
