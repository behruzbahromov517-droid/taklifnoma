import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
}

export function QrCodeSvg({
  value,
  size = 76,
  darkColor = '#1D2421',
  lightColor = '#FFFFFF',
  className = '',
}: QrCodeSvgProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      setDataUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(trimmed, {
      margin: 1,
      width: 240,
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, darkColor, lightColor]);

  if (!dataUrl) return null;

  return (
    <div
      className={`inline-flex items-center justify-center rounded-md overflow-hidden border border-black/10 bg-white p-1 shadow-xs ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={dataUrl}
        alt="Manzil QR kodi"
        className="w-full h-full object-contain"
      />
    </div>
  );
}
