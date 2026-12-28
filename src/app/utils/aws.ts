import 'server-only';

import {
  S3Client,
  ListObjectsV2Command,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { getSignedUrl as getCloudfrontSignedUrl } from '@aws-sdk/cloudfront-signer';
import { Track } from '@/app/types';
import { isDownloadable } from '@/app/components/AudioPlayer/trackFilter';
import { getTrackDuration, getTrackWave } from '@/app/utils/trackPeaks';
import { serverEnv } from '@/env';
import { logger } from '@/app/utils/logger';

const s3Client = new S3Client({
  region: serverEnv.AWS_REGION,
  credentials: {
    accessKeyId: serverEnv.AWS_ACCESS_KEY_ID,
    secretAccessKey: serverEnv.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = serverEnv.AWS_BUCKET_NAME;

/**
 * Parse track metadata from the file key
 * Format: [year][original artist][name][type][artist].mp3
 */
const parseTrackMetadata = (fileKey: string) => {
  const fileName = fileKey.split('/').pop() || '';
  const cleanFileName = fileName.replace(/\.(mp3|wav)$/, '');
  const matches = cleanFileName.match(/\[[^[\]]*\]/g) || [];
  const parts = matches.map((m) => m.slice(1, -1));

  return {
    year: parseInt(parts[0] || '9999', 10),
    originalArtist: parts[1] || '',
    name: parts[2] || '',
    type: parts[3] || '',
    artist: parts[4] || 'A-Shay',
  };
};

/**
 * Format track title based on metadata
 */
const formatTrackTitle = (metadata: {
  originalArtist: string;
  name: string;
  type: string;
}): string => {
  const { originalArtist, name, type } = metadata;
  const typeString = type.trim().length > 0 ? ` - ${type}` : '';

  return originalArtist.trim().length > 0
    ? `${originalArtist}: ${name}${typeString}`
    : `${name}${typeString}`;
};

/**
 * List all audio tracks from S3 bucket
 */
export async function getAudioFilesList(): Promise<Track[]> {
  try {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: 'tracks/',
    });

    const response = await s3Client.send(command);
    if (!response.Contents) return [];

    const tracks: Track[] = response.Contents.filter(
      (item) => item.Key && /\.(mp3|wav)$/i.test(item.Key)
    )
      .map((item) => {
        const metadata = parseTrackMetadata(item.Key || '');
        const title = formatTrackTitle(metadata);

        const key = item.Key || '';
        const duration = getTrackDuration(key);
        const wave = getTrackWave(key);

        return {
          id: key,
          title: title,
          artist: metadata.artist,
          path: key,
          year: metadata.year,
          originalArtist: metadata.originalArtist,
          name: metadata.name,
          type: metadata.type,
          // Full peaks are sent per track by /api/music/url; the listing only
          // carries what every row shows.
          ...(duration !== undefined && { duration }),
          ...(wave !== undefined && { wave }),
        };
      })
      .sort((a, b) => b.year - a.year);

    return tracks;
  } catch (error) {
    logger.error('Error fetching audio files from S3:', error);
    throw error;
  }
}

/**
 * Get a signed URL for the audio file
 * If CloudFront is configured, returns a CloudFront signed URL
 * Otherwise, returns an S3 pre-signed URL
 */
export async function getAudioUrl(path: string): Promise<string> {
  const cloudfrontDomain = serverEnv.CLOUDFRONT_DOMAIN;
  const cloudfrontKeyPairId = serverEnv.CLOUDFRONT_KEY_PAIR_ID;
  const cloudfrontPrivateKey = serverEnv.CLOUDFRONT_PRIVATE_KEY;

  try {
    if (cloudfrontDomain && cloudfrontKeyPairId && cloudfrontPrivateKey) {
      try {
        let privateKey = cloudfrontPrivateKey;
        if (!privateKey.includes('-----BEGIN RSA PRIVATE KEY-----')) {
          privateKey = Buffer.from(privateKey, 'base64').toString('utf-8');
        }

        const cleanDomain = cloudfrontDomain.replace(/^https?:\/\//, '');
        const url = `https://${cleanDomain}/${path}`;

        return getCloudfrontSignedUrl({
          url,
          keyPairId: cloudfrontKeyPairId,
          privateKey: privateKey,
          dateLessThan: new Date(Date.now() + 3600 * 1000).toISOString(),
        });
      } catch (cloudfrontError) {
        logger.error('Error getting CloudFront URL:', cloudfrontError);
      }
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: path,
      ResponseContentDisposition: 'inline',
    });

    return await getSignedUrl(s3Client, command, {
      expiresIn: 3600,
    });
  } catch (error) {
    logger.error('Error getting audio URL:', error);
    throw error;
  }
}

/**
 * Get a signed URL that saves the file under its title instead of playing it.
 * Always S3: browsers ignore `<a download>` across origins, so the response has
 * to carry Content-Disposition, and S3 can set that per signed URL.
 * Null when the track may only be streamed.
 */
export async function getAudioDownloadUrl(
  path: string
): Promise<string | null> {
  const metadata = parseTrackMetadata(path);
  if (!isDownloadable(metadata)) return null;

  const title = formatTrackTitle(metadata);
  const extension = path.slice(path.lastIndexOf('.'));
  // encodeURIComponent leaves ' ( ) * alone, which RFC 5987 does not allow.
  const fileName = encodeURIComponent(`${title}${extension}`).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );

  return getSignedUrl(
    s3Client,
    new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: path,
      ResponseContentDisposition: `attachment; filename*=UTF-8''${fileName}`,
    }),
    { expiresIn: 300 }
  );
}
