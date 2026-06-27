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
  sendOTP: (login: string) => Promise<boolean>;
  verifyOTP: (login: string, otp: string) => Promise<boolean>;
  customerSendOTP: (login: string) => Promise<boolean>;
  customerVerifyOTP: (login: string, otp: string) => Promise<boolean>;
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
sendOTP: async (login: string) => {
  set({ isLoading: true });

  try {
    await api.post("/auth/send-otp", {
      login,
    });

    set({ isLoading: false });

    return true;
  } catch (error) {
    console.error(error);

    set({ isLoading: false });

    return false;
  }
},
verifyOTP: async (login: string, otp: string) => {
  set({ isLoading: true });

  try {
    const response = await api.post("/auth/verify-otp", {
      login,
      otp,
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
  } catch (error) {
    console.error(error);

    set({
      isLoading: false,
    });

    return false;
  }
},
customerSendOTP: async (login: string) => {
  set({ isLoading: true });

  try {
    await api.post("/auth/customer/send-otp", {
      login,
    });

    set({ isLoading: false });

    return true;
  } catch (error) {
    console.log(error);

    set({ isLoading: false });

    return false;
  }
},

customerVerifyOTP: async (login: string, otp: string) => {
  set({ isLoading: true });

  try {
    const response = await api.post(
      "/auth/customer/verify-otp",
      {
        login,
        otp,
      }
    );

    const data = response.data;

    set({
      user: {
        id: String(data.id),
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: "customer",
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
  } catch (error) {
    console.log(error);

    set({
      isLoading: false,
    });

    return false;
  }
},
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

      register: async (data) => {
  set({ isLoading: true });

  try {
    await api.post("/auth/register", {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
    });

    set({
      isLoading: false,
    });

    return true;

  } catch (error) {
    console.log(error);

    set({
      isLoading: false,
    });

    return false;
  }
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
