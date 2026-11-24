import { STORAGE_BUCKET } from '@/lib/env';
import { createClient } from '@/lib/supabase/client';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_SIZE = 5 * 1024 * 1024;

/** Upload côté navigateur (RLS Storage selon le bucket). Renvoie l'URL publique. */
export async function uploadImage(file: File, folder: string, bucket: string = STORAGE_BUCKET): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Format non pris en charge : utilisez JPG, PNG, WebP ou AVIF.');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('Image trop lourde : 5 Mo maximum.');
  }

  const extension = file.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const supabase = createClient();

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });

  if (error) throw new Error(`Échec de l’envoi de l’image : ${error.message}`);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
