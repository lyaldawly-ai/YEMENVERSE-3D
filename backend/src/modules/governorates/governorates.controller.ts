import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { GovernoratesService } from './governorates.service';
import { CreateGovernorateDto, UpdateGovernorateDto } from './dto/governorates.dto';
import { Public, Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('governorates')
export class GovernoratesController {
  constructor(private readonly governoratesService: GovernoratesService) {}

  @Public()
  @Get()
  findAll(@Query('includeUnpublished') includeUnpublished?: string) {
    return this.governoratesService.findAll(includeUnpublished === 'true');
  }

  @Public()
  @Get(':identifier')
  findOne(
    @Param('identifier') identifier: string,
    @Query('includeUnpublished') includeUnpublished?: string,
  ) {
    return this.governoratesService.findBySlugOrId(identifier, includeUnpublished === 'true');
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateGovernorateDto, @CurrentUser('id') actorId: string) {
    return this.governoratesService.create(dto, actorId);
  }

  @Roles(UserRole.CONTENT_MANAGER, UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateGovernorateDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.governoratesService.update(id, dto, actorId);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.governoratesService.remove(id, actorId);
  }
}
