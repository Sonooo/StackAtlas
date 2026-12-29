export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export interface Mailer {
  send(message: EmailMessage): Promise<{ id: string }>;
}

export function assertEmail(message: EmailMessage) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.to)) {
    throw new Error("Invalid recipient address");
  }
  if (/[\r\n]/.test(message.to) || /[\r\n]/.test(message.subject)) {
    throw new Error("Header injection detected");
  }
  if (!message.subject.trim() || !message.text.trim()) {
    throw new Error("Subject and text body are required");
  }
}

export function createMemoryMailer(): Mailer & { sent: EmailMessage[] } {
  const sent: EmailMessage[] = [];
  return {
    sent,
    async send(message) {
      assertEmail(message);
      sent.push({ ...message });
      return { id: `mem-${sent.length}` };
    },
  };
}
