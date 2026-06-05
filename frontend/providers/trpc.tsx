import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: "user" | "admin";
}

export interface ProfileResponse {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  profession?: string | null;
  title?: string | null;
  bio?: string | null;
  location?: string | null;
  phone?: string | null;
  skills?: string[] | null;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    website?: string;
    instagram?: string;
    facebook?: string;
  } | null;
  experience?: {
    company: string;
    role: string;
    period: string;
    description?: string;
  }[] | null;
  projects?: {
    name: string;
    description?: string;
    link?: string;
    techStack?: string[];
  }[] | null;
  contactDetails?: {
    email?: string;
    address?: string;
    website?: string;
  } | null;
}

interface QueryOptions<TData> {
  enabled?: boolean;
  retry?: boolean | number;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  onSuccess?: (data: TData) => void;
  onError?: (err: any) => void;
}

interface MutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables, context: any) => void | Promise<any>;
  onError?: (err: any, variables: TVariables, context: any) => void | Promise<any>;
}

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("auth_token");
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("x-auth-token", token);
  }
  headers.set("Content-Type", "application/json");

  const response = await fetch(path, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.message || "API request failed");
  }

  return response.json();
}

export const trpc = {
  useUtils(): any {
    const queryClient = useQueryClient();
    return {
      invalidate() {
        return queryClient.invalidateQueries();
      },
      profile: {
        myProfile: {
          invalidate() {
            return queryClient.invalidateQueries({ queryKey: ["myProfile"] });
          }
        },
        list: {
          invalidate() {
            return queryClient.invalidateQueries({ queryKey: ["profileList"] });
          }
        }
      }
    } as any;
  },
  auth: {
    me: {
      useQuery(_input?: any, options?: QueryOptions<UserResponse | null>): UseQueryResult<UserResponse | null, any> {
        return useQuery({
          queryKey: ["currentUser"],
          queryFn: () => apiFetch("/api/auth/me"),
          ...options,
        });
      }
    },
    logout: {
      useMutation(options?: MutationOptions<any, void>): UseMutationResult<any, any, void, any> {
        return useMutation({
          mutationFn: () => apiFetch("/api/auth/logout", { method: "POST" }),
          ...options,
        });
      }
    }
  },
  localAuth: {
    login: {
      useMutation(options?: MutationOptions<{ success: boolean; token: string; user: UserResponse }, any>): UseMutationResult<{ success: boolean; token: string; user: UserResponse }, any, any, any> {
        return useMutation({
          mutationFn: (input: any) => apiFetch("/api/local-auth/login", {
            method: "POST",
            body: JSON.stringify(input)
          }),
          ...options,
        });
      }
    },
    googleLogin: {
      useMutation(options?: MutationOptions<{ success: boolean; token: string; user: UserResponse }, any>): UseMutationResult<{ success: boolean; token: string; user: UserResponse }, any, any, any> {
        return useMutation({
          mutationFn: (input: any) => apiFetch("/api/local-auth/google-login", {
            method: "POST",
            body: JSON.stringify(input)
          }),
          ...options,
        });
      }
    },
    signup: {
      useMutation(options?: MutationOptions<{ success: boolean; token: string; user: UserResponse }, any>): UseMutationResult<{ success: boolean; token: string; user: UserResponse }, any, any, any> {
        return useMutation({
          mutationFn: (input: any) => apiFetch("/api/local-auth/signup", {
            method: "POST",
            body: JSON.stringify(input)
          }),
          ...options,
        });
      }
    }
  },
  profile: {
    myProfile: {
      useQuery(_input?: any, options?: QueryOptions<ProfileResponse | null>): UseQueryResult<ProfileResponse | null, any> {
        return useQuery({
          queryKey: ["myProfile"],
          queryFn: () => apiFetch("/api/profile/my-profile"),
          ...options,
        });
      }
    },
    getById: {
      useQuery(input?: { id: string }, options?: QueryOptions<ProfileResponse | null>): UseQueryResult<ProfileResponse | null, any> {
        return useQuery({
          queryKey: ["profile", input?.id],
          queryFn: () => apiFetch(`/api/profile/${input?.id}`),
          ...options,
        });
      }
    },
    update: {
      useMutation(options?: MutationOptions<{ success: boolean; profile: any }, any>): UseMutationResult<{ success: boolean; profile: any }, any, any, any> {
        return useMutation({
          mutationFn: (input: any) => apiFetch("/api/profile", {
            method: "PUT",
            body: JSON.stringify(input)
          }),
          ...options,
        });
      }
    }
  }
};

const queryClient = new QueryClient();

export function TRPCProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
