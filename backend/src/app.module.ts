import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './common/prisma/prisma.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { GovernoratesModule } from './modules/governorates/governorates.module';
import { LandmarksModule } from './modules/landmarks/landmarks.module';
import { HeritageFactsModule } from './modules/heritage-facts/heritage-facts.module';
import { MediaAssetsModule } from './modules/media-assets/media-assets.module';
import { HotspotsModule } from './modules/hotspots/hotspots.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { ReportsModule } from './modules/reports/reports.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AiGuideModule } from './modules/ai-guide/ai-guide.module';
import { RecognitionModule } from './modules/recognition/recognition.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuditLogsModule,
    AuthModule,
    UsersModule,
    GovernoratesModule,
    LandmarksModule,
    HeritageFactsModule,
    MediaAssetsModule,
    HotspotsModule,
    ReviewsModule,
    FavoritesModule,
    ReportsModule,
    DashboardModule,
    AiGuideModule,
    RecognitionModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
