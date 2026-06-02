
import ChatPage from '#/pages/chat'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return <ChatPage/>
}
