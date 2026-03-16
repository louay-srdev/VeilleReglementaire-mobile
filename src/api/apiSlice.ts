import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthLoginRequest,
  AuthRegisterRequest,
  AuthResponse,
  ProfileResponse,
  RegulationsQueryParams,
  RegulationsResponse,
  ComplianceMapping,
  UpdateComplianceStatusRequest,
  ActionPlanItem,
  CreateActionPlanRequest,
  UpdateActionPlanRequest,
  DashboardStats,
} from '../types/api.types';
import { API_BASE_URL } from '../config/api.config';
import type { RootState } from '../store';

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

// Wrapper pour ajouter des logs aux requêtes
const loggedBaseQuery = async (args: any, api: any, extraOptions: any) => {
  console.log('🔗 API Request:', {
    url: typeof args === 'string' ? args : args.url,
    method: typeof args === 'string' ? 'GET' : args.method || 'GET',
    baseURL: API_BASE_URL,
  });

  const result = await baseQuery(args, api, extraOptions);

  if (result.error) {
    console.log('❌ API Error:', {
      url: typeof args === 'string' ? args : args.url,
      status: result.error.status,
      error: result.error.data,
    });
  } else {
    console.log('✅ API Success:', {
      url: typeof args === 'string' ? args : args.url,
      status: result.meta?.response?.status,
      dataSize: JSON.stringify(result.data).length,
    });
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: loggedBaseQuery,
  tagTypes: ['Profile', 'Regulations', 'Compliance', 'ActionPlans', 'Dashboard'],
  endpoints: (builder) => ({
    // ----- Auth -----
    login: builder.mutation<AuthResponse, AuthLoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    register: builder.mutation<AuthResponse, AuthRegisterRequest>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
    }),
    getProfile: builder.query<ProfileResponse, void>({
      query: () => '/auth/profile',
      providesTags: ['Profile'],
    }),

    // ----- Regulations -----
    getRegulations: builder.query<RegulationsResponse, RegulationsQueryParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.type) searchParams.set('type', params.type);
        if (params?.ministry) searchParams.set('ministry', params.ministry);
        if (params?.authority) searchParams.set('authority', params.authority);
        if (params?.riskLevel) searchParams.set('riskLevel', params.riskLevel);
        if (params?.domain) searchParams.set('domain', params.domain);
        if (params?.search) searchParams.set('search', params.search);
        if (params?.page) searchParams.set('page', String(params.page));
        if (params?.limit) searchParams.set('limit', String(params.limit));
        const qs = searchParams.toString();
        return { url: `/regulation${qs ? `?${qs}` : ''}` };
      },
      providesTags: (_, __, arg) => [{ type: 'Regulations', id: arg?.search ?? 'list' }],
    }),
    getRegulationById: builder.query<RegulationsResponse['data'][0], string>({
      query: (id) => `/regulation/${id}`,
      providesTags: (_, __, id) => [{ type: 'Regulations', id }],
    }),

    // ----- Compliance -----
    getClientCompliance: builder.query<ComplianceMapping[], string>({
      query: (clientId) => `/compliance/client/${clientId}`,
      providesTags: (_, __, clientId) => [{ type: 'Compliance', id: clientId }],
    }),
    getClientApplicableCompliance: builder.query<ComplianceMapping[], string>({
      query: (clientId) => `/compliance/client/${clientId}/applicable`,
      providesTags: (_, __, clientId) => [{ type: 'Compliance', id: `applicable-${clientId}` }],
    }),
    updateComplianceStatus: builder.mutation<
      ComplianceMapping,
      { id: string; body: UpdateComplianceStatusRequest }
    >({
      query: ({ id, body }) => ({
        url: `/compliance/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Compliance' }, { type: 'Dashboard' }],
    }),

    // ----- Action Plans -----
    getActionPlansByClient: builder.query<ActionPlanItem[], string>({
      query: (clientId) => `/action-plan/client/${clientId}`,
      providesTags: (_, __, clientId) => [{ type: 'ActionPlans', id: clientId }],
    }),
    createActionPlan: builder.mutation<ActionPlanItem, CreateActionPlanRequest>({
      query: (body) => ({
        url: '/action-plan',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ActionPlans', 'Dashboard'],
    }),
    updateActionPlan: builder.mutation<
      ActionPlanItem,
      { id: string; body: UpdateActionPlanRequest }
    >({
      query: ({ id, body }) => ({
        url: `/action-plan/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['ActionPlans', 'Dashboard'],
    }),

    // ----- Dashboard -----
    getDashboardStats: builder.query<DashboardStats, { clientId?: string; domain?: string } | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.clientId) searchParams.set('clientId', params.clientId);
        if (params?.domain) searchParams.set('domain', params.domain);
        const qs = searchParams.toString();
        return { url: `/dashboard/stats${qs ? `?${qs}` : ''}` };
      },
      providesTags: ['Dashboard'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useGetRegulationsQuery,
  useGetRegulationByIdQuery,
  useGetClientComplianceQuery,
  useGetClientApplicableComplianceQuery,
  useUpdateComplianceStatusMutation,
  useGetActionPlansByClientQuery,
  useCreateActionPlanMutation,
  useUpdateActionPlanMutation,
  useGetDashboardStatsQuery,
} = apiSlice;
