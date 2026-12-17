import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MemoryRepository } from './infrastructure/memory.repository';
import { admin, contact, documents, deadlines, organizations, changes, procedures } from './infrastructure/demo-data';

@Module({
  controllers: [AppController],
  providers: [{
    provide: AppService,
    useFactory: () => new AppService({
      admin, contact, procedures,
      documents: new MemoryRepository(documents),
      deadlines: new MemoryRepository(deadlines),
      organizations: new MemoryRepository(organizations),
      changes: new MemoryRepository(changes),
    }),
  }],
})
export class AppModule {}
