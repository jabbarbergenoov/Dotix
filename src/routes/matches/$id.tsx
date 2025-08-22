import MatchPage from '@/pages/Match'
import { createFileRoute, useParams } from '@tanstack/react-router'

export const Route = createFileRoute('/matches/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = useParams({ from: '/matches/$id' })

  return (
    //@ts-ignore
    <MatchPage id={id}/>
  )
}
