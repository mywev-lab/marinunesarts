import { NatalView, natalMetadata } from '@/views/natal'

export const generateMetadata = () => natalMetadata('pt')

export default function Page() {
  return <NatalView locale="pt" />
}
