import { Injectable, Logger } from '@nestjs/common';
import { ATTENTION_KINDS, AttentionKind, AttentionSignal } from 'unicore-common';
import { ATTENTION_SOURCE_TIMEOUT_MS } from 'src/common/constants';
import { WebhookDeliveriesService } from 'src/admin/webhook/webhook-deliveries.service';
import { RconQueueService } from 'src/game/servers/rcon/rcon-queue.service';
import { PunishmentViews } from 'src/game/punishments/punishment-views.service';
import { ModulesService } from 'src/modules/modules.service';
import { ThemesService } from 'src/modules/themes.service';
import { ExtensionCatalogService } from 'src/modules/catalog/catalog.service';

export interface AttentionAccess {
  rconServers: string[] | null | false;
  purchases: boolean;
  webhooks: boolean;
  extensions: boolean;
}

type AttentionSource = { kind: AttentionKind; load: () => Promise<AttentionSignal[]> };

@Injectable()
export class AttentionService {
  private readonly logger = new Logger('AttentionService');

  constructor(
    private rcon: RconQueueService,
    private webhooks: WebhookDeliveriesService,
    private punishments: PunishmentViews,
    private modules: ModulesService,
    private themes: ThemesService,
    private catalog: ExtensionCatalogService,
  ) {}

  async signals(access: AttentionAccess, request: any): Promise<AttentionSignal[]> {
    const sources = this.sources(access, request);
    const results = await Promise.allSettled(sources.map((source) => this.withTimeout(source.load())));

    const collected: AttentionSignal[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') collected.push(...result.value);
      else this.logger.warn(`Источник «${sources[index].kind}» пропущен: ${this.reason(result.reason)}`);
    });

    return ATTENTION_KINDS.flatMap((kind) =>
      collected.filter((signal) => signal.kind === kind && signal.count > 0).sort((left, right) => right.count - left.count),
    );
  }

  private sources(access: AttentionAccess, request: any): AttentionSource[] {
    const sources: AttentionSource[] = [];

    if (access.rconServers !== false) {
      const servers = access.rconServers;

      sources.push({
        kind: 'rcon_failed',
        load: async () =>
          (await this.rcon.countFailedByServer(servers)).map((row) => ({
            kind: 'rcon_failed',
            count: row.count,
            subject: { id: row.serverId, name: row.name },
          })),
      });
    }

    if (access.purchases)
      sources.push({
        kind: 'punishment_purchases',
        load: async () => [{ kind: 'punishment_purchases', count: await this.punishments.countActivePurchases(request) }],
      });

    if (access.webhooks)
      sources.push({
        kind: 'webhook_failed',
        load: async () =>
          (await this.webhooks.countFailedByNews()).map((row) => ({
            kind: 'webhook_failed',
            count: row.count,
            subject: { id: String(row.newsId), name: row.title },
          })),
      });

    if (access.extensions) {
      sources.push(
        {
          kind: 'module_broken',
          load: async () => [
            { kind: 'module_broken', count: (await this.modules.find()).filter((module) => module.status === 'broken').length },
          ],
        },
        {
          kind: 'theme_broken',
          load: async () => [
            {
              kind: 'theme_broken',
              count: this.themes.find().themes.filter((theme) => theme.status === 'broken' || theme.status === 'incompatible').length,
            },
          ],
        },
        { kind: 'module_update', load: () => this.updates('module') },
        { kind: 'theme_update', load: () => this.updates('theme') },
      );
    }

    return sources;
  }

  private async updates(kind: 'module' | 'theme'): Promise<AttentionSignal[]> {
    const { entries } = await this.catalog.catalog(kind);

    return [{ kind: `${kind}_update`, count: entries.filter((entry) => entry.status === 'update').length }];
  }

  private withTimeout<T>(task: Promise<T>): Promise<T> {
    let timer: NodeJS.Timeout;

    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`нет ответа за ${ATTENTION_SOURCE_TIMEOUT_MS} мс`)), ATTENTION_SOURCE_TIMEOUT_MS);
    });

    return Promise.race([task, timeout]).finally(() => clearTimeout(timer));
  }

  private reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
