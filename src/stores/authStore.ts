import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types';
import { currentUser } from '@/data/mockData';
import api from "@/lib/api";

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  loginAsCustomer: (email: string, password: string) => Promise<boolean>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<boolean>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
  set({ isLoading: true });

  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const data = response.data;

    set({
      user: {
        id: String(data.id),
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: "owner",
        isVerified: true,
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: "active",
      },
      token: data.access_token,
      isAuthenticated: true,
      isLoading: false,
    });

    return true;
  } 
  catch (error: any) {
    console.log("LOGIN ERROR");
    console.log(error);
    console.log(error.response);
    console.log(error.response?.data);

    set({
        isLoading: false,
    });

    return false;
}
},

      loginAsCustomer: async (email: string, _password: string) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const customerUser: User = {
          id: 'u10',
          email: email,
          name: 'Rajesh Kumar',
          phone: '+919876543210',
          role: 'customer',
          isVerified: true,
          lastLogin: new Date().toISOString(),
          createdAt: '2023-06-15',
          updatedAt: new Date().toISOString(),
          status: 'active',
        };
        
        set({
          user: customerUser,
          token: 'mock-jwt-token-customer',
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      },

      register: async (_data) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 1500));
        set({ isLoading: false });
        return true;
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      hasRole: (roles: UserRole[]) => {
        const user = get().user;
        if (!user) return false;
        return roles.includes(user.role);
      },
    }),
    {
      name: 'jayasree-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
