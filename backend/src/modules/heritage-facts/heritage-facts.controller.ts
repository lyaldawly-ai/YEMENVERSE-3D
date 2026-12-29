import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { HeritageFactsService } from './heritage-facts.service';
import { CreateHeritageFactDto, UpdateHeritageFactDto } from './dto/heritage-facts.dto';
import { Public, Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('heritage-facts')
export class HeritageFactsController {
  constructor(private readonly service: HeritageFactsService) {}

  @Public()
  @Get('landmark/:landmarkId')
  findByLandmark(@Param('landmarkId') landmarkId: string) {
    return this.service.findByLandmark(landmarkId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateHeritageFactDto, @CurrentUser('id') actorId: string) {
    return this.service.create(dto, actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateHeritageFactDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.service.update(id, dto, actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.service.remove(id, actorId);
  }
}
