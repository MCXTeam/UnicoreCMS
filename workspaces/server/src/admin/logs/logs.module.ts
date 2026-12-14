import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '@common';
import { User } from '../users/entities/user.entity';
import { LogsService } from './logs.service';
import { LogsController } from './logs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, User])],
  providers: [LogsService],
  controllers: [LogsController],
  exports: [LogsService],
})
export class LogModule {}
