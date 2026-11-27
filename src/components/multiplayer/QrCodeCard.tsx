import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { QrCode } from 'lucide-react'

interface QrCodeCardProps {
  url: string
  pin: string
}

export function QrCodeCard({ url, pin }: QrCodeCardProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    setError(false)

    QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#071124',
        light: '#FFFFFF',
      },
    })
      .then((generated) => {
        if (active) setDataUrl(generated)
      })
      .catch(() => {
        if (active) setError(true)
      })

    return () => {
      active = false
    }
  }, [url])

  return (
    <div className="flex flex-col items-center rounded-2xl border border-white/12 bg-[#071124]/85 p-5 text-center">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
        <QrCode className="h-4 w-4" aria-hidden="true" />
        Acesso rápido pelo celular
      </div>

      <div className="mt-4 flex h-[216px] w-[216px] items-center justify-center rounded-2xl bg-white p-3 shadow-lg">
        {error ? (
          <p className="px-3 text-xs font-medium text-slate-700">
            Não foi possível gerar o QR Code. Compartilhe o PIN ou o link da sala.
          </p>
        ) : dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR Code para entrar na sala QUIMILIBRAS com PIN ${pin}`}
            className="h-full w-full rounded-lg object-contain"
          />
        ) : (
          <span className="text-xs font-medium text-slate-600">Gerando QR Code...</span>
        )}
      </div>

      <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-slate-300">
        Aponte a câmera do celular para abrir a entrada com o PIN já preenchido.
      </p>
    </div>
  )
}
