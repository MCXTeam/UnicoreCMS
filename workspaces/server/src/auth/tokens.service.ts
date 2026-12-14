import { UnprocessableEntityException, Injectable, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenExpiredError } from 'jsonwebtoken';
import { User } from 'src/admin/users/entities/user.entity';
import { UsersService } from 'src/admin/users/users.service';
import { MoreThanOrEqual, Not, Repository } from 'typeorm';
import { envConfig, AUDIT_USER_TYPE } from 'unicore-common';
import { RefreshToken } from './entities/refresh-token.entity';
import { JWTMinecraftPayload, JWTPayload, JWTRefreshPayload } from './interfaces/jwt-payload';
import { v4 as uuidv4 } from 'uuid';
import { AuthenticatedDto } from './dto/authenticated.dto';
import { InjectRepository } from '@nestjs/typeorm';
import ms from 'ms';
import { AuditService, MomentWrapper, REFRESH_ROTATION_LEEWAY_MS, clientName } from '@common';

@Injectable()
export class TokensService {
  constructor(
    @Inject('moment')
    private moment: MomentWrapper,
    @InjectRepository(RefreshToken)
    private tokensRepository: Repository<RefreshToken>,
    private usersService: UsersService,
    private auditService: AuditService,
    private jwt: JwtService,
  ) {}

  async generateAccessToken(user: User, launcherSession?: string): Promise<string> {
    const payload: JWTPayload = {
      sub: user.uuid,
      type: 'access',
      ...(launcherSession ? { launcherSession } : {}),
    };

    return this.jwt.sign(payload, {
      expiresIn: envConfig.jwtExpires as ms.StringValue,
    });
  }

  async generateMinecraftAccessToken(user: User, refreshPayload: JWTRefreshPayload): Promise<string> {
    const payload: JWTMinecraftPayload = {
      sub: user.uuid,
      ref: refreshPayload.jwtid,
      type: 'minecraft',
    };

    return this.jwt.sign(payload, {
      expiresIn: envConfig.jwtRefreshExpires as ms.StringValue,
    });
  }

  async generateRefreshToken(user: User, agent?: string, ip?: string): Promise<string> {
    const expires = this.moment()
      .utc()
      .add(ms(envConfig.jwtRefreshExpires as ms.StringValue), 'milliseconds')
      .toDate();
    const token = await this.tokensRepository.save({
      agent,
      ip,
      user,
      expires,
    });

    const payload: JWTRefreshPayload = {
      sub: user.uuid,
      jwtid: token.uuid,
      type: 'refresh',
    };

    return this.jwt.signAsync(payload, {
      expiresIn: envConfig.jwtRefreshExpires as ms.StringValue,
    });
  }

  async rotateRefreshToken(user: User, refreshToken: RefreshToken, ip?: string): Promise<string> {
    refreshToken.previousUuid = refreshToken.uuid;
    refreshToken.uuid = uuidv4();
    refreshToken.rotated = this.moment().utc().toDate();
    if (ip) refreshToken.ip = ip;

    await this.tokensRepository.save(refreshToken);

    const payload: JWTRefreshPayload = {
      sub: user.uuid,
      jwtid: refreshToken.uuid,
      type: 'refresh',
    };

    return this.jwt.signAsync(payload, {
      expiresIn: envConfig.jwtRefreshExpires as ms.StringValue,
    });
  }

  async decodeToken(token: string): Promise<JWTRefreshPayload | JWTPayload> {
    try {
      return await this.jwt.verifyAsync(token);
    } catch (e) {
      if (e instanceof TokenExpiredError) {
        throw new UnprocessableEntityException('Token expired');
      } else {
        throw new UnprocessableEntityException('Token malformed');
      }
    }
  }

  private async resolveRotatedToken(jwtid: string, ip?: string): Promise<RefreshToken | null> {
    const rotated = await this.tokensRepository.findOne({ where: { previousUuid: jwtid }, relations: ['user'] });

    if (!rotated) return null;

    const withinLeeway = rotated.rotated && this.moment().utc().diff(this.moment(rotated.rotated).utc()) <= REFRESH_ROTATION_LEEWAY_MS;

    if (withinLeeway) return rotated;

    await this.tokensRepository.remove(rotated);

    this.auditService.record({
      action: 'auth.token.reuse',
      status: 'failure',
      actor: { type: AUDIT_USER_TYPE, id: rotated.user?.uuid, name: rotated.user?.username },
      ip: ip ?? rotated.ip,
      client: clientName(rotated.agent),
      meta: { session: rotated.uuid },
      immediate: true,
    });

    throw new UnprocessableEntityException('Refresh token reuse detected');
  }

  async resolveRefreshToken(encoded: string, ip?: string): Promise<{ user: User; token: RefreshToken }> {
    const payload = (await this.decodeToken(encoded)) as JWTRefreshPayload;

    if (payload.type !== 'refresh' || !payload.jwtid) {
      throw new UnprocessableEntityException('Invalid refresh token');
    }

    const token =
      (await this.tokensRepository.findOneBy({
        uuid: payload.jwtid,
        expires: MoreThanOrEqual(this.moment().utc().toDate()),
      })) ?? (await this.resolveRotatedToken(payload.jwtid, ip));

    if (!token) {
      throw new UnprocessableEntityException('Refresh token not found');
    }

    const user = await this.usersService.getById(payload.sub, ['skin', 'cloak', 'roles']);

    if (!user) {
      throw new UnprocessableEntityException('Refresh token malformed');
    }

    return { user, token };
  }

  async createTokensFromRefreshToken(
    refresh: string,
    options: { agent?: string; ip?: string; rotate?: boolean } = {},
  ): Promise<Omit<AuthenticatedDto, 'user'>> {
    const { ip, rotate = true } = options;
    const { token, user } = await this.resolveRefreshToken(refresh, ip);

    const refreshToken = rotate ? await this.rotateRefreshToken(user, token, ip) : refresh;

    if (!rotate) {
      token.updated = this.moment().utc().toDate();
      await this.tokensRepository.save(token);
    }

    const accessToken = await this.generateAccessToken(user);

    return { accessToken, refreshToken };
  }

  async revokeRefreshToken(encoded: string): Promise<void> {
    const payload = (await this.decodeToken(encoded)) as JWTRefreshPayload;

    if (payload.type !== 'refresh' || !payload.jwtid) {
      throw new UnprocessableEntityException('Invalid refresh token');
    }

    const token = await this.tokensRepository.findOneBy({
      uuid: payload.jwtid,
    });

    if (token) {
      await this.tokensRepository.remove(token);
    }
  }

  async revokeRefreshTokenBySession(uuid: string): Promise<void> {
    const token = await this.tokensRepository.findOneBy({ uuid });

    if (token) {
      await this.tokensRepository.remove(token);
    }
  }

  async revokeRefreshTokensByUser(user: User): Promise<void> {
    const token = await this.tokensRepository.findBy({ user: { uuid: user.uuid } });

    if (token) {
      await this.tokensRepository.remove(token);
    }
  }

  async revokeRefreshTokensByUserOther(user: User, token: string): Promise<void> {
    let payload: JWTRefreshPayload = null;

    if (token) {
      try {
        payload = (await this.decodeToken(token)) as JWTRefreshPayload;
      } catch {}
    }

    if (!payload?.jwtid) return;

    const tok = await this.tokensRepository.findBy({ user: { uuid: user.uuid }, uuid: Not(payload.jwtid) });

    await this.tokensRepository.remove(tok);
  }

  async revokeRefreshTokenBySessionAndUser(user: User, id: number): Promise<void> {
    const token = await this.tokensRepository.findOneBy({ user: { uuid: user.uuid }, id });

    if (token) {
      await this.tokensRepository.remove(token);
    }
  }

  async sessions(user: User, token: string) {
    let current = null;

    if (token) {
      try {
        const payload = (await this.decodeToken(token)) as JWTRefreshPayload;
        current = await this.tokensRepository.findOneBy({ uuid: payload.jwtid });
      } catch {}
    }

    return {
      current,
      all: await this.tokensRepository.find({
        where: { user: { uuid: user.uuid } },
        order: { updated: 'DESC' },
      }),
    };
  }
}
