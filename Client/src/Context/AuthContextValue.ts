import { createContext } from 'react';

export interface UserSession {
 id: number;
 username: string;
 email: string;
 accessToken: string;
 refreshToken?: string;
 lastActive: Date;
 avatar?: string;
 balance?: number;
}

export interface CurrentUser {
 id: number;
 username: string;
 email: string;
 avatar?: string;
 balance?: number;
}

export type AuthContextType = {
 loggedIn: boolean;
 currentUser: CurrentUser | null;
 availableUsers: UserSession[];
 login: (token: string, userInfo: CurrentUser) => Promise<void>;
 logout: (userId?: number) => void;
 switchToUser: (userId: number) => Promise<boolean>;
 addUserSession: (userSession: UserSession) => void;
 removeUserSession: (userId: number) => void;
 refreshUserSessions: () => void;
 profileUpdated: boolean;
 setProfileUpdated: (updated: boolean) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
