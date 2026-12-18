import type { Logger } from '../logging/logger';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailSender {
  readonly provider: string;
  readonly isConfigured: boolean;
  send(message: EmailMessage): Promise<void>;
}

function redactEmail(email: string): string {
  const [local, domain] = email.split('@');
  return `${(local ?? '').slice(0, 2)}***@${domain ?? 'unknown'}`;
}

export interface CreateEmailSenderOptions {
  provider: 'none' | 'console';
  logger: Logger;
}

/**
 * Provider abstraction for transactional email. No real provider is bundled.
 *
 * - `none` (default): no delivery is possible; callers must report this honestly.
 * - `console`: development sink that prints the message (including links) to the
 *   server log. It does NOT deliver email and must never be used in production.
 */
export function createEmailSender(options: CreateEmailSenderOptions): EmailSender {
  if (options.provider === 'console') {
    return {
      provider: 'console',
      isConfigured: true,
      async send(message: EmailMessage): Promise<void> {
        options.logger.warn('email written to console provider (NOT delivered)', {
          to: redactEmail(message.to),
          subject: message.subject,
          body: message.text,
        });
      },
    };
  }

  return {
    provider: 'none',
    isConfigured: false,
    async send(): Promise<void> {
      throw new Error('No email provider is configured.');
    },
  };
}
