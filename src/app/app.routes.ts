import { Routes } from '@angular/router';
import { ClaimList } from './features/claims/claim-list/claim-list';
import { NewFnol } from './features/new-fnol/new-fnol';
import { ClaimDetails } from './features/claims/claim-details/claim-details';
import { Reports } from './features/reports/reports/reports';
import { Login } from './auth/login/login';
import { authGuard } from './core/guard/auth-guard';
import { roleGuard } from './core/guard/role-guard';
import { Admin } from './features/admin/admin';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'claims', component: ClaimList, canActivate: [authGuard] },
  { path: 'claims-details/:id', component: ClaimDetails, canActivate: [authGuard] }, 
  {
    path: 'claims/newfnol',
    component: NewFnol,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Agent', 'Officer', 'Admin'] },
  },
  {
    path: 'reports',
    component: Reports,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Manager', 'Admin', 'Auditor'] },
  },
  {
    path: 'admin',
    component: Admin,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] },
  },
  { path: '**', redirectTo: 'login' },
];