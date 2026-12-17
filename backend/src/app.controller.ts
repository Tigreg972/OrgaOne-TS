import { BadRequestException, Body, ConflictException, Controller, Delete, Get, Header, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post, StreamableFile } from '@nestjs/common';
import type { AdministrativeDocument, DashboardData, ID, User, Deadline, ChangeRequest } from '@orgaone/types';
import { AppService } from './app.service';
import { isCreateDocument, isUpdateDocument, isCreateDeadline, isUpdateDeadline, isCreateChange, isUpdateTarget } from './types/document.validation';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): User {
    return this.appService.getHello();
  }

  @Get('dashboard')
  getDashboard(): DashboardData {
    return this.appService.getDashboard();
  }

  /** Valide le JSON inconnu avant de transmettre les données au service. */
  @Post('documents')
  createDocument(@Body() body: unknown): AdministrativeDocument {
    if (!isCreateDocument(body)) throw new BadRequestException('Document invalide (PDF, PNG, JPEG, 4 Mo maximum).');
    return this.appService.createDocument(body);
  }

  @Patch('documents/:id')
  updateDocument(@Param('id', ParseIntPipe) id: ID, @Body() body: unknown): AdministrativeDocument {
    if (!isUpdateDocument(body)) throw new BadRequestException('Modification invalide.');
    const document = this.appService.updateDocument(id, body);
    if (!document) throw new NotFoundException('Document introuvable.');
    return document;
  }

  @Delete('documents/:id')
  @HttpCode(204)
  removeDocument(@Param('id', ParseIntPipe) id: ID): void {
    if (!this.appService.removeDocument(id)) throw new NotFoundException('Document introuvable.');
  }

  @Get('documents/:id/file')
  @Header('X-Content-Type-Options', 'nosniff')
  getFile(@Param('id', ParseIntPipe) id: ID): StreamableFile {
    const file = this.appService.getFile(id);
    if (!file) throw new NotFoundException('Aucun fichier joint.');
    return new StreamableFile(file.bytes, {
      type: file.attachment.mime,
      disposition: "attachment; filename*=UTF-8''" + encodeURIComponent(file.attachment.name),
    });
  }

  @Post('deadlines')
  createDeadline(@Body() body: unknown): Deadline {
    if (!isCreateDeadline(body)) throw new BadRequestException('Échéance invalide.');
    return this.appService.createDeadline(body);
  }

  @Patch('deadlines/:id')
  updateDeadline(@Param('id', ParseIntPipe) id: ID, @Body() body: unknown): Deadline {
    if (!isUpdateDeadline(body)) throw new BadRequestException('Échéance invalide.');
    const deadline = this.appService.updateDeadline(id, body);
    if (!deadline) throw new NotFoundException('Échéance introuvable.');
    return deadline;
  }

  @Post('changes')
  createChange(@Body() body: unknown): ChangeRequest {
    if (!isCreateChange(body)) throw new BadRequestException('Nouvelle information invalide.');
    const change = this.appService.createChange(body);
    if (!change) throw new ConflictException('Cette démarche est déjà en cours.');
    return change;
  }

  @Patch('changes/:id/targets/:targetId')
  updateTarget(@Param('id', ParseIntPipe) id: ID, @Param('targetId', ParseIntPipe) targetId: ID, @Body() body: unknown): ChangeRequest {
    if (!isUpdateTarget(body)) throw new BadRequestException('Statut invalide.');
    const change = this.appService.updateTarget(id, targetId, body);
    if (!change) throw new NotFoundException('Démarche introuvable.');
    return change;
  }
}
