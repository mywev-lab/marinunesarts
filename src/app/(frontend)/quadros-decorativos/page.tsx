import { QuadrosView, quadrosMetadata } from '@/views/quadros'

export const generateMetadata = () => quadrosMetadata()

export default function Page() {
  return <QuadrosView />
}
