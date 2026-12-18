import type { AppConfig } from '../../config/env';
import { DatabaseError } from '../../db/errors';
import {
  conflict,
  invalidCredentials,
  serviceUnavailable,
  unauthorized,
  validationError,
} from '../../errors/AppError';
import type { EmailSender } from '../../email/emailSender';
import type { Logger } from '../../logging/logger';
import type { UsersRepository } from '../users/users.repository';
import type { AuthRepository } from './auth.repository';
import {
  hashPassword,
  validatePasswordPolicy,
  verifyAgainstDummyHash,
  verifyPassword,
} from './password';
import { generateId, generateOpaqueToken, hashToken } from './tokens';
import type { PublicAccount, UserAccount } from './auth.types';
import type { LoginInput, RegisterInput } from './auth.schemas';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export interface RequestMetadata {
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AuthServiceDependencies {
  authRepository: AuthRepository;
  usersRepository: UsersRepository;
  config: AppConfig;
  emailSender: EmailSender;
  logger: Logger;
}

export interface IssuedSession {
  token: string;
  csrfToken: string;
  expiresAt: Date;
}

export interface LoginResult {
  account: PublicAccount;
  session: IssuedSession;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export class AuthService {
  constructor(private readonly deps: AuthServiceDependencies) {}

  private get authRepo(): AuthRepository {
    return this.deps.authRepository;
  }

  private get usersRepo(): UsersRepository {
    return this.deps.usersRepository;
  }

  private get config(): AppConfig {
    return this.deps.config;
  }

  async toPublicAccount(account: UserAccount): Promise<PublicAccount> {
    const [profile, roles, permissions] = await Promise.all([
      this.usersRepo.getProfileByUserId(account.id),
      this.authRepo.getUserRoles(account.id),
      this.authRepo.getUserPermissions(account.id),
    ]);

    return {
      id: account.id,
      email: account.email,
      displayName: profile?.displayName ?? account.email.split('@')[0] ?? 'WUKUZA member',
      accountStatus: account.accountStatus,
      emailVerified: account.emailVerifiedAt !== null,
      roles,
      permissions,
      createdAt: account.createdAt.toISOString(),
      lastLoginAt: account.lastLoginAt?.toISOString() ?? null,
    };
  }

  private async audit(
    eventType: string,
    outcome: 'success' | 'failure',
    metadata: RequestMetadata,
    userId: string | null = null,
    extra: Record<string, unknown> = {}
  ): Promise<void> {
    try {
      await this.authRepo.recordAuditEvent({
        userId,
        eventType,
        outcome,
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent?.slice(0, 255) ?? null,
        metadata: extra,
      });
    } catch (error) {
      this.deps.logger.warn('failed to record authentication audit event', { eventType, error });
    }
  }

  private async issueEmailVerification(
    userId: string,
    email: string,
    metadata: RequestMetadata
  ): Promise<void> {
    const token = generateOpaqueToken();
    const expiresAt = new Date(
      Date.now() + this.config.auth.emailVerificationTtlHours * 60 * 60 * 1000
    );
    await this.authRepo.createEmailVerificationToken({
      id: generateId(),
      userId,
      tokenHash: hashToken(token),
      expiresAt,
    });

    if (!this.deps.emailSender.isConfigured) {
      this.deps.logger.warn('email provider not configured; verification email was not sent', {
        userId,
      });
      return;
    }

    const link = `${this.config.server.appUrl}/?verify_token=${encodeURIComponent(token)}`;
    await this.deps.emailSender.send({
      to: email,
      subject: 'Verify your WUKUZA email address',
      text: `Welcome to WUKUZA.\n\nVerify your email address by opening:\n${link}\n\nThis link expires in ${this.config.auth.emailVerificationTtlHours} hours. If you did not create an account, ignore this message.`,
    });
    await this.audit('email_verification_sent', 'success', metadata, userId);
  }

  async register(input: RegisterInput, metadata: RequestMetadata): Promise<PublicAccount> {
    const email = normalizeEmail(input.email);
    const policy = validatePasswordPolicy(input.password);
    if (!policy.valid) {
      throw validationError(
        'Password does not meet the security requirements.',
        policy.errors.map((message) => ({ path: 'password', message }))
      );
    }

    if (input.countryCode && !(await this.usersRepo.countryExists(input.countryCode))) {
      throw validationError('Unsupported country code.', [
        { path: 'countryCode', message: 'Country is not supported yet.' },
      ]);
    }

    if (await this.authRepo.findAccountByEmail(email)) {
      throw conflict('An account with this email already exists.');
    }

    const userId = generateId();
    const passwordHash = await hashPassword(input.password);
    const displayName = input.displayName?.trim() || email.split('@')[0] || 'WUKUZA member';

    try {
      await this.authRepo.createAccount({
        userId,
        email,
        passwordHash,
        displayName,
        countryCode: input.countryCode ?? null,
      });
    } catch (error) {
      if (error instanceof DatabaseError && error.databaseCode === '23505') {
        throw conflict('An account with this email already exists.');
      }
      throw error;
    }

    await this.audit('register', 'success', metadata, userId);
    await this.issueEmailVerification(userId, email, metadata);

    const account = await this.authRepo.findAccountById(userId);
    if (!account) throw new Error('Account creation succeeded but the account could not be read.');
    return this.toPublicAccount(account);
  }

  private async createSession(
    userId: string,
    csrfToken: string,
    metadata: RequestMetadata
  ): Promise<IssuedSession> {
    const token = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + this.config.auth.sessionTtlHours * 60 * 60 * 1000);
    await this.authRepo.createSession({
      id: generateId(),
      userId,
      tokenHash: hashToken(token),
      csrfTokenHash: hashToken(csrfToken),
      expiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent?.slice(0, 255) ?? null,
    });
    return { token, csrfToken, expiresAt };
  }

  async login(
    input: LoginInput,
    csrfToken: string,
    metadata: RequestMetadata
  ): Promise<LoginResult> {
    const email = normalizeEmail(input.email);
    const account = await this.authRepo.findAccountByEmail(email);

    if (!account) {
      await verifyAgainstDummyHash(input.password);
      await this.audit('login', 'failure', metadata, null, { reason: 'unknown_account' });
      throw invalidCredentials();
    }

    if (account.lockedUntil !== null && account.lockedUntil.getTime() > Date.now()) {
      await this.audit('login', 'failure', metadata, account.id, { reason: 'locked' });
      throw invalidCredentials();
    }

    if (account.accountStatus !== 'active') {
      await this.audit('login', 'failure', metadata, account.id, { reason: 'inactive_account' });
      throw invalidCredentials();
    }

    const passwordValid = await verifyPassword(input.password, account.passwordHash);
    if (!passwordValid) {
      await this.authRepo.recordFailedLogin(account.id, MAX_FAILED_ATTEMPTS, LOCK_MINUTES);
      await this.audit('login', 'failure', metadata, account.id, { reason: 'bad_password' });
      throw invalidCredentials();
    }

    await this.authRepo.recordSuccessfulLogin(account.id);
    const session = await this.createSession(account.id, csrfToken, metadata);
    await this.audit('login', 'success', metadata, account.id);

    const refreshed = (await this.authRepo.findAccountById(account.id)) ?? account;
    return { account: await this.toPublicAccount(refreshed), session };
  }

  async logout(sessionId: string, userId: string, metadata: RequestMetadata): Promise<void> {
    await this.authRepo.revokeSession(sessionId);
    await this.audit('logout', 'success', metadata, userId);
  }

  async getCurrentAccount(userId: string): Promise<PublicAccount> {
    const account = await this.authRepo.findAccountById(userId);
    if (!account) throw unauthorized();
    return this.toPublicAccount(account);
  }

  async changePassword(
    userId: string,
    currentSessionId: string,
    input: { currentPassword: string; newPassword: string },
    metadata: RequestMetadata
  ): Promise<void> {
    const account = await this.authRepo.findAccountById(userId);
    if (!account) throw unauthorized();

    if (!(await verifyPassword(input.currentPassword, account.passwordHash))) {
      await this.audit('password_change', 'failure', metadata, userId, {
        reason: 'bad_current_password',
      });
      throw validationError('Current password is incorrect.', [
        { path: 'currentPassword', message: 'Current password is incorrect.' },
      ]);
    }

    const policy = validatePasswordPolicy(input.newPassword);
    if (!policy.valid) {
      throw validationError(
        'New password does not meet the security requirements.',
        policy.errors.map((message) => ({ path: 'newPassword', message }))
      );
    }

    await this.authRepo.updatePasswordHash(userId, await hashPassword(input.newPassword));
    await this.authRepo.revokeAllSessionsForUser(userId, currentSessionId);
    await this.authRepo.invalidateResetTokensForUser(userId);
    await this.audit('password_change', 'success', metadata, userId);
  }

  async requestPasswordReset(emailInput: string, metadata: RequestMetadata): Promise<void> {
    if (!this.deps.emailSender.isConfigured) {
      throw serviceUnavailable(
        'Password reset email cannot be sent because no email provider is configured on the server.'
      );
    }

    const email = normalizeEmail(emailInput);
    const account = await this.authRepo.findAccountByEmail(email);
    if (!account) {
      await this.audit('password_reset_request', 'failure', metadata, null, {
        reason: 'unknown_account',
      });
      return;
    }

    const token = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + this.config.auth.passwordResetTtlMinutes * 60 * 1000);
    await this.authRepo.createPasswordResetToken({
      id: generateId(),
      userId: account.id,
      tokenHash: hashToken(token),
      expiresAt,
      requestedIp: metadata.ipAddress,
    });

    const link = `${this.config.server.appUrl}/?reset_token=${encodeURIComponent(token)}`;
    await this.deps.emailSender.send({
      to: account.email,
      subject: 'Reset your WUKUZA password',
      text: `A password reset was requested for your WUKUZA account.\n\nOpen this link to choose a new password:\n${link}\n\nThis link expires in ${this.config.auth.passwordResetTtlMinutes} minutes and can be used once. If you did not request it, ignore this message.`,
    });
    await this.audit('password_reset_request', 'success', metadata, account.id);
  }

  async confirmPasswordReset(
    token: string,
    newPassword: string,
    metadata: RequestMetadata
  ): Promise<void> {
    const policy = validatePasswordPolicy(newPassword);
    if (!policy.valid) {
      throw validationError(
        'Password does not meet the security requirements.',
        policy.errors.map((message) => ({ path: 'newPassword', message }))
      );
    }

    const record = await this.authRepo.findValidResetToken(hashToken(token));
    if (!record) {
      throw validationError('This password reset link is invalid or has expired.', [
        { path: 'token', message: 'Invalid or expired token.' },
      ]);
    }

    await this.authRepo.updatePasswordHash(record.userId, await hashPassword(newPassword));
    await this.authRepo.markResetTokenUsed(record.id);
    await this.authRepo.revokeAllSessionsForUser(record.userId);
    await this.authRepo.invalidateResetTokensForUser(record.userId);
    await this.audit('password_reset_complete', 'success', metadata, record.userId);
  }

  async verifyEmail(token: string, metadata: RequestMetadata): Promise<void> {
    const record = await this.authRepo.findValidEmailToken(hashToken(token));
    if (!record) {
      throw validationError('This email verification link is invalid or has expired.', [
        { path: 'token', message: 'Invalid or expired token.' },
      ]);
    }
    await this.authRepo.markEmailTokenUsed(record.id);
    await this.authRepo.markEmailVerified(record.userId);
    await this.audit('email_verified', 'success', metadata, record.userId);
  }
}
