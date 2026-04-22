export interface Config {
  yandex: {
    apiKey: string;
    folderId: string;
    baseUrl: string;
    modelLite: string;
    modelPro: string;
  };
  agentMode: boolean;
  mcpServerUrl?: string;
  storage: {
    bucket?: string;
    accessKey?: string;
    secretKey?: string;
    endpoint: string;
  };
  session: {
    secret: string;
  };
  oauth: {
    yandex: {
      clientId?: string;
      clientSecret?: string;
      redirectUri?: string;
    };
  };
  appUrl: string;
}

export function loadConfig(): Config {
  return {
    yandex: {
      apiKey: process.env.YANDEX_API_KEY ?? '',
      folderId: process.env.YANDEX_FOLDER_ID ?? '',
      baseUrl: process.env.YANDEX_BASE_URL ?? 'https://llm.api.cloud.yandex.net',
      modelLite: process.env.YANDEX_MODEL_LITE ?? 'yandexgpt-lite/latest',
      modelPro: process.env.YANDEX_MODEL_PRO ?? 'yandexgpt/latest',
    },
    agentMode: (process.env.ENABLE_AGENT_MODE ?? 'false').toLowerCase() === 'true',
    mcpServerUrl: process.env.MCP_SERVER_URL || undefined,
    storage: {
      bucket: process.env.YC_S3_BUCKET || undefined,
      accessKey: process.env.YC_S3_ACCESS_KEY || undefined,
      secretKey: process.env.YC_S3_SECRET_KEY || undefined,
      endpoint: process.env.YC_S3_ENDPOINT ?? 'https://storage.yandexcloud.net',
    },
    session: {
      secret: process.env.SESSION_SECRET ?? 'dev-insecure-execos-session-secret-change-me',
    },
    oauth: {
      yandex: {
        clientId: process.env.YANDEX_OAUTH_CLIENT_ID || undefined,
        clientSecret: process.env.YANDEX_OAUTH_CLIENT_SECRET || undefined,
        redirectUri: process.env.YANDEX_OAUTH_REDIRECT_URI || undefined,
      },
    },
    appUrl: process.env.APP_URL ?? 'https://execos-aej.pages.dev',
  };
}

export function requireYandexConfig(cfg: Config): void {
  if (!cfg.yandex.apiKey) {
    throw new Error('YANDEX_API_KEY is not set');
  }
  if (!cfg.yandex.folderId) {
    throw new Error('YANDEX_FOLDER_ID is not set');
  }
}
