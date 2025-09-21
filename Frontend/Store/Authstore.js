import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useauthstore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      loading: false,
      error: null,
      isAuthenticated:false,

  
      signup: async (formData) => {
        set({ loading: true, error: null });
        try {
          const res = await fetch("http://localhost:3000/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          });

          const data = await res.json();
          if (!res.ok) throw new Error(data.message || "Signup failed");

          set({ user: data.user,isAuthenticated:true, token: data.token });
          return true;
        } catch (err) {
          set({ error: err.message });
          return false;
        } finally {
          set({ loading: false });
        }
      },

      	logout: async () => {
		set({ isLoading: true, error: null });
		try {
			await fetch(`http://localhost:3000/auth/logout`,{
        method:"POST"
      });
			set({ user: null, isAuthenticated: false, error: null, isLoading: false });
		} catch (error) {
			set({ error: "Error logging out", isLoading: false });
			throw error;
		}
	},

      
      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const res = await fetch("http://localhost:3000/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });

          const data = await res.json();
          if (!res.ok) throw new Error(data.message || "Login failed");

          set({ user: data.user,isAuthenticated:true, token: data.token });
          return true;
        } catch (err) {
          set({ error: err.message });
          return false;
        } finally {
          set({ loading: false });
        }
      },

  
      googleLogin: async (credential) => {
        set({ loading: true, error: null });
        try {
          const res = await fetch("http://localhost:3000/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: credential }),
          });

          const data = await res.json();
          if (!res.ok) throw new Error(data.message || "Google login failed");

          set({ user: data.user,isAuthenticated:true, token: data.token });
          return true;
        } catch (err) {
          set({ error: err.message });
          return false;
        } finally {
          set({ loading: false });
        }
      },
}),
    {
      name: "auth-storage", 
      getStorage: () => localStorage, 
    }
  )
);