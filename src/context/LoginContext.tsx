import { createContext, useContext, useState } from "react";


interface LoginContextType {
  step: number;
  next: () => void;
  prev: () => void;
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

export const LoginProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [step, setStep] = useState(0);

  const next = ()=> setStep((value)=> value+1)
  const prev = ()=> setStep((value)=> value-1)

  return (
    <LoginContext.Provider value={{ step, next, prev }}>
      {children}
    </LoginContext.Provider>
  );
};

export const useLogin = () => {
  const context = useContext(LoginContext);
  if (!context) {
    throw new Error('useLogin must be used within a LoginProvider');
  }
  return context;
};
