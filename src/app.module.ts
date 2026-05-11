import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { WorkspaceModule } from './workspace/workspace.module';
import { BoardModule } from './board/board.module';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    // .env Configuration (Globally)
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env`, // Change it later using cross env
    }),

    // TypeOrm Configuration using .env file
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    // Event Emitter Intialization
    EventEmitterModule.forRoot({
      wildcard: true,
    }),
    // App modules
    UsersModule,
    WorkspaceModule,
    BoardModule,
    TasksModule,
    AuditModule,
  ],
  controllers: [AppController],
  providers: [
    // Validation Pipe for Class Validators
    AppService,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    },
    // Using the Authintication guard for the whole app
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
