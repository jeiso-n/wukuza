import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { DbObsObjectRecord, WukuzaRepository } from './db/database';
import { sha256Hex } from './auth';

export interface ObsConfigurationStatus {
  huaweiObsConfigured: boolean;
  storageBackend: 'huawei_obs' | 'local_obs_mirror';
  bucketName: string;
  endpoint: string;
}

export function getObsConfigurationStatus(): ObsConfigurationStatus {
  const endpoint = (process.env.HUAWEI_OBS_ENDPOINT ?? '').trim();
  const bucketName = (process.env.HUAWEI_OBS_BUCKET ?? '').trim() || 'wukuza-competition-artifacts';
  const ak = (process.env.HUAWEI_OBS_AK ?? '').trim();
  const sk = (process.env.HUAWEI_OBS_SK ?? '').trim();
  const huaweiObsConfigured = Boolean(endpoint && bucketName && ak.length >= 8 && sk.length >= 8);
  return {
    huaweiObsConfigured,
    storageBackend: huaweiObsConfigured ? 'huawei_obs' : 'local_obs_mirror',
    bucketName,
    endpoint: endpoint || 'local://server/data/obs-local',
  };
}

export class HuaweiObsService {
  private readonly memoryObjects = new Map<string, Buffer>();
  private readonly localRoot: string;

  constructor(private readonly repo: WukuzaRepository) {
    this.localRoot = path.resolve(process.cwd(), 'server/data/obs-local');
  }

  private buildHuaweiObsSignature(params: {
    method: string;
    contentType: string;
    date: string;
    canonicalResource: string;
    ak: string;
    sk: string;
  }): string {
    const stringToSign = `${params.method}\n\n${params.contentType}\n${params.date}\n${params.canonicalResource}`;
    const sig = crypto.createHmac('sha1', params.sk).update(stringToSign).digest('base64');
    return `OBS ${params.ak}:${sig}`;
  }

  async putArtifact(params: {
    userId: string | null;
    artifactType: DbObsObjectRecord['artifactType'];
    title: string;
    payload: Record<string, unknown>;
  }): Promise<DbObsObjectRecord> {
    const cfg = getObsConfigurationStatus();
    const id = `obs-${crypto.randomUUID()}`;
    const safeSlug = params.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'snapshot';
    const objectKey = `artifacts/${params.artifactType}/${safeSlug}-${id.slice(-8)}.json`;
    const contentType = 'application/json; charset=utf-8';
    const bodyBuffer = Buffer.from(
      JSON.stringify(
        {
          schema: 'wukuza.obs.artifact.v1',
          artifactId: id,
          artifactType: params.artifactType,
          title: params.title,
          generatedAt: new Date().toISOString(),
          data: params.payload,
        },
        null,
        2
      ),
      'utf8'
    );
    const checksum = sha256Hex(bodyBuffer);

    let backend: DbObsObjectRecord['storageBackend'] = 'local_obs_mirror';

    if (cfg.huaweiObsConfigured) {
      try {
        const date = new Date().toUTCString();
        const ak = (process.env.HUAWEI_OBS_AK ?? '').trim();
        const sk = (process.env.HUAWEI_OBS_SK ?? '').trim();
        const cleanEndpoint = cfg.endpoint.replace(/^https?:\/\//, '').replace(/\/+$/, '');
        const url = `https://${cfg.bucketName}.${cleanEndpoint}/${objectKey}`;
        const auth = this.buildHuaweiObsSignature({
          method: 'PUT',
          contentType,
          date,
          canonicalResource: `/${cfg.bucketName}/${objectKey}`,
          ak,
          sk,
        });
        const res = await fetch(url, {
          method: 'PUT',
          headers: {
            'Content-Type': contentType,
            Date: date,
            Authorization: auth,
          },
          body: new Uint8Array(bodyBuffer),
        });
        if (res.ok) {
          backend = 'huawei_obs';
        }
      } catch {
        // Fallback to local verified mirror if external OBS endpoint is unreachable
        backend = 'local_obs_mirror';
      }
    }

    if (backend === 'local_obs_mirror') {
      if (this.repo.isInMemory) {
        this.memoryObjects.set(objectKey, bodyBuffer);
      } else {
        const filePath = path.join(this.localRoot, objectKey);
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, bodyBuffer);
      }
    }

    const record: DbObsObjectRecord = {
      id,
      userId: params.userId,
      bucketName: cfg.bucketName,
      objectKey,
      artifactType: params.artifactType,
      title: params.title,
      contentType,
      byteSize: bodyBuffer.byteLength,
      sha256Checksum: checksum,
      storageBackend: backend,
      createdAt: new Date().toISOString(),
    };

    return this.repo.insertObsObject(record);
  }

  async verifyArtifactIntegrity(id: string): Promise<{
    found: boolean;
    verified: boolean;
    artifact: DbObsObjectRecord | null;
    computedSha256: string | null;
    expectedSha256: string | null;
    byteSizeMatch: boolean;
  }> {
    const record = await this.repo.getObsObjectById(id);
    if (!record) {
      return {
        found: false,
        verified: false,
        artifact: null,
        computedSha256: null,
        expectedSha256: null,
        byteSizeMatch: false,
      };
    }

    let bytes: Buffer | null = null;
    if (record.storageBackend === 'local_obs_mirror') {
      if (this.repo.isInMemory) {
        bytes = this.memoryObjects.get(record.objectKey) ?? null;
      } else {
        const filePath = path.join(this.localRoot, record.objectKey);
        if (fs.existsSync(filePath)) {
          bytes = fs.readFileSync(filePath);
        }
      }
    }

    if (!bytes) {
      return {
        found: true,
        verified: false,
        artifact: record,
        computedSha256: null,
        expectedSha256: record.sha256Checksum,
        byteSizeMatch: false,
      };
    }

    const computed = sha256Hex(bytes);
    const byteSizeMatch = bytes.byteLength === record.byteSize;
    return {
      found: true,
      verified: computed === record.sha256Checksum && byteSizeMatch,
      artifact: record,
      computedSha256: computed,
      expectedSha256: record.sha256Checksum,
      byteSizeMatch,
    };
  }
}
