import React, { createContext, useContext, useState, ReactNode } from 'react';

// 🔹 Tipagem do contexto
interface NotificationContextProps {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
}

// 🔹 Criação do contexto
const NotificationContext = createContext<NotificationContextProps>({
  unreadCount: 0,
  setUnreadCount: () => {},
});

// 🔹 Hook para usar o contexto em qualquer componente
export const useNotificationContext = () => useContext(NotificationContext);

// 🔹 Provider que envolve toda a aplicação
export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  return (
    <NotificationContext.Provider value={{ unreadCount, setUnreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
};
