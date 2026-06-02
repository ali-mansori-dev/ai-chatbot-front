import ChatPage from '#/pages/chat'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/chat/$chatId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <ChatPage/>
}
