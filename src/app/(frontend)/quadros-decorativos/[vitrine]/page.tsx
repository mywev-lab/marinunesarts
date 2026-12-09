import { VitrineView, vitrineMetadata, vitrineParams } from '@/views/vitrine'

type Props = { params: Promise<{ vitrine: string }> }

export const generateStaticParams = vitrineParams

export async function generateMetadata({ params }: Props) {
  return vitrineMetadata((await params).vitrine)
}

export default async function Page({ params }: Props) {
  return <VitrineView slug={(await params).vitrine} />
}
