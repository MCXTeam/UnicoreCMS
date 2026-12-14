import { Audit } from '@common';
import { Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { Public } from 'src/auth/decorators/public.decorator';
import { Permissions } from '../roles/decorators/permission.decorator';
import { matchPermission } from '../roles/guards/permisson.guard';
import { PageInput } from './dto/page.input';
import { PagePathInput } from './dto/page-path.input';
import { PagesService } from './pages.service';

@Controller('pages')
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Permissions(['panel.access', 'panel.pages.create'])
  @Audit({ action: 'content.create', target: 'page' })
  @Post()
  async create(@Req() request: any, @Body() body: PageInput) {
    return this.pagesService.create(body, await matchPermission(['panel.pages.code'], request));
  }

  @Public()
  @Get()
  find() {
    return this.pagesService.find();
  }

  @Public()
  @Get('rules')
  rules() {
    return this.pagesService.rules();
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const page = await this.pagesService.findOne(id);

    if (!page) {
      throw new NotFoundException();
    }

    return page;
  }

  @Public()
  @Post('path')
  async findByPath(@Body() input: PagePathInput) {
    const page = await this.pagesService.findByPath(input.path);

    if (!page) {
      throw new NotFoundException();
    }

    return page;
  }

  @Permissions(['panel.access', 'panel.pages.update'])
  @Audit({ action: 'content.update', target: 'page', param: 'id' })
  @Patch(':id')
  async update(@Req() request: any, @Param('id', ParseIntPipe) id: number, @Body() body: PageInput) {
    return this.pagesService.update(id, body, await matchPermission(['panel.pages.code'], request));
  }

  @Permissions(['panel.access', 'panel.pages.delete'])
  @Audit({ action: 'content.delete', target: 'page', param: 'id' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pagesService.remove(id);
  }
}
