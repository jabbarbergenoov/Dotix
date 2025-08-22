import Matches from '@/pages/Matches'
import {  createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/matches/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Matches/>
  )
}
