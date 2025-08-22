import HeroPage from '@/pages/HeroPage'
import { createFileRoute, useParams } from '@tanstack/react-router'

export const Route = createFileRoute('/hero/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = useParams({ from: '/hero/$id' })

  return <HeroPage id={id} />
}
