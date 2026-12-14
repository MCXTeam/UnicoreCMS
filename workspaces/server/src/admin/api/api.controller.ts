import { Audit } from '@common';
import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Req } from '@nestjs/common';
import { Permissions } from '../roles/decorators/permission.decorator';
import { ApiService } from './api.service';
import { ApiInput } from './dto/api.input';

@Permissions(['panel.api.read'])
@Controller('admin/api')
export class ApiController {
  constructor(private apiService: ApiService) {}

  @Get()
  find() {
    return this.apiService.find();
  }

  @Get(':secret')
  async findOne(@Param('secret') secret: string) {
    const apikey = await this.apiService.findOne(secret);

    if (!apikey) {
      throw new NotFoundException();
    }

    return apikey;
  }

  @Permissions(['panel.api.manage'])
  @Audit({ action: 'apikey.create', target: 'apikey', meta: ['comment'] })
  @Post()
  create(@Req() request: any, @Body() body: ApiInput) {
    return this.apiService.create(body, request);
  }

  @Permissions(['panel.api.manage'])
  @Audit({ action: 'apikey.update', target: 'apikey', param: 'secret' })
  @Patch(':secret')
  update(@Req() request: any, @Param('secret') secret: string, @Body() body: ApiInput) {
    return this.apiService.update(secret, body, request);
  }

  @Permissions(['panel.api.manage'])
  @Audit({ action: 'apikey.delete', target: 'apikey', param: 'secret' })
  @Delete(':secret')
  remove(@Param('secret') secret: string) {
    return this.apiService.remove(secret);
  }
}
