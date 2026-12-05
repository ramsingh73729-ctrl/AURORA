import { Module } from '@nestjs/common';
import { HealthController } from './health';
import { Resources } from './resources';
import { AuthController } from './auth/auth.controller';
import { EmailQueue } from './auth/mail';
import { AuthGuard, RolesGuard } from './auth/guards';
import { GoogleController } from './auth/google.controller';
@Module({controllers:[HealthController,AuthController,GoogleController],providers:[Resources,EmailQueue,AuthGuard,RolesGuard]})
export class AppModule {}
