import { Controller, Get, Query, Req } from '@nestjs/common';
import { Permissions } from '../roles/decorators/permission.decorator';
import { matchPermission } from '../roles/guards/permisson.guard';
import { allowedServers } from '../roles/server-scope';
import { AttentionService } from './attention.service';
import { DashboardService } from './dashboard.service';
import { RevenueQuery } from './dto/revenue.dto';
import { anyScope, AttentionSignal, DashboardStatSection, DASHBOARD_STAT_PERMISSIONS, DASHBOARD_STAT_SECTIONS } from 'unicore-common';

@Permissions(['panel.access'])
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private dahboardService: DashboardService, private attentionService: AttentionService) {}

  @Get('stats')
  async stats(@Req() request: any) {
    const allowed = await Promise.all(
      DASHBOARD_STAT_SECTIONS.map(async (section) =>
        (await matchPermission([anyScope(DASHBOARD_STAT_PERMISSIONS[section])], request)) ? section : null,
      ),
    );

    return this.dahboardService.stats(
      allowed.filter(Boolean) as DashboardStatSection[],
      await allowedServers(request, 'panel.dashboard.purchases'),
    );
  }

  @Get('attention')
  async attention(@Req() request: any): Promise<AttentionSignal[]> {
    const [rconAllowed, rconServers, purchases, webhooks, extensions] = await Promise.all([
      matchPermission([anyScope('panel.servers.rcon')], request),
      allowedServers(request, 'panel.servers.rcon'),
      matchPermission([['panel.punishments.purchases', 'panel.punishments.purchases.*'], { or: true }], request),
      matchPermission(['panel.news.publish'], request),
      matchPermission(['panel.extensions.read'], request),
    ]);

    return this.attentionService.signals({ rconServers: rconAllowed ? rconServers : false, purchases, webhooks, extensions }, request);
  }

  @Permissions(['panel.access', 'panel.revenue.access', 'panel.revenue.read.*'])
  @Get('revenue')
  async revenue(@Req() request: any, @Query() query: RevenueQuery) {
    return this.dahboardService.revenue(query, await allowedServers(request, 'panel.revenue.read'));
  }

  @Permissions(['panel.access', 'panel.revenue.access', 'panel.revenue.items.*'])
  @Get('revenue/items')
  async revenueItems(@Req() request: any, @Query() query: RevenueQuery) {
    return this.dahboardService.revenueItems(query, await allowedServers(request, 'panel.revenue.items'));
  }
}
