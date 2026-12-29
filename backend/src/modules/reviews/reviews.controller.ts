import { Body, Controller, Get, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/reviews.dto';
import { Roles } from '../../common/decorators/auth.decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('reviews')
@Roles(UserRole.ADMIN)
export class ReviewsController {
  constructor(private readonly service: ReviewsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('pending')
  findPending() {
    return this.service.findPendingLandmarks();
  }

  @Post()
  create(@Body() dto: CreateReviewDto, @CurrentUser('id') reviewerId: string) {
    return this.service.reviewLandmark(dto, reviewerId);
  }
}
