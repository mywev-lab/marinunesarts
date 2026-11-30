import { NatalView, natalMetadata } from '@/views/natal'

export const generateMetadata = () => natalMetadata('en')

export default function Page() {
  return <NatalView locale="en" />
}
