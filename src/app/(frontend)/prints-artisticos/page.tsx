import { VitrineView, vitrineMetadata } from '@/views/vitrine'

/** Vitrine com endereço na raiz do site (Portfólio e loja → Vitrines, "Endereço na raiz do site") */
export const generateMetadata = () => vitrineMetadata('prints-artisticos', true)

export default function Page() {
  return <VitrineView slug="prints-artisticos" root />
}
