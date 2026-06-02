import { LoginProvider, useLogin } from "#/context/LoginContext"
import StepCode from "./steps/step-code"
import StepPhone from "./steps/step-phone"

export const LoginForm =()=>{
    return (
    <LoginProvider>
        <Provider/>
    </LoginProvider>
    )
}

const steps= [StepPhone, StepCode]

const Provider = () => {
    const {step} = useLogin()
    const CurrentStep = steps[step]
    
    return (
        <div className="mx-auto max-w-sm space-y-4">
            <CurrentStep/>
        </div>
    )
}