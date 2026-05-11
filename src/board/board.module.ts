import { Module } from '@nestjs/common';
import { BoardController } from './board.controller';
import { BoardService } from './board.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Board } from './entities/board.entity';
import { WorkspaceModule } from '../workspace/workspace.module';
import { BoardGateway } from './board.gateway';
import { BoardBroadcastService } from './board.broadcast.service';

@Module({
  imports: [TypeOrmModule.forFeature([Board]), WorkspaceModule],
  controllers: [BoardController],
  providers: [BoardService, BoardGateway, BoardBroadcastService],
})
export class BoardModule {}
