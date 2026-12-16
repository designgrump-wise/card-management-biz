import { useState } from 'react';
import Image from '@/components/PrototypeImage';
import { Send } from '@transferwise/icons';
import { getMerchantAvatar } from '../lib/merchant-avatars';

export function TransactionAvatarContent({ merchant, logo, size = 48 }: {
  merchant?: string | null;
  logo?: string | null;
  size?: 24 | 32 | 40 | 48;
}) {
  const [failedLogos, setFailedLogos] = useState<string[]>([]);
  const source = [getMerchantAvatar(merchant), logo].find(
    (candidate) => candidate && !failedLogos.includes(candidate),
  );

  if (!source) {
    return <Send size={size === 24 ? 16 : 24} />;
  }

  return (
    <Image
      key={source}
      src={source}
      width={size}
      height={size}
      sizes={`${size}px`}
      className="block h-full w-full rounded-full object-contain!"
      alt=""
      onError={() => setFailedLogos((current) =>
        current.includes(source) ? current : [...current, source],
      )}
    />
  );
}
