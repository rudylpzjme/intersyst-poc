// src/store/index.ts

import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './slices/uiSlice';
// Importa otros slices aquí (ej. 'dataSlice' para datos de ERP/CRM/SCM)

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    // Aquí se agregarían otros reducers:
    // crm: crmReducer,
    // erp: erpReducer,
    // scm: scmReducer,
  },
});

// Tipado para el estado y el dispatcher del store
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
