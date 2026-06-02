import { LoginForm } from '#/components/login-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div className='bg-gray-100 min-h-screen flex justify-center items-center'><LoginForm/></div>
}
