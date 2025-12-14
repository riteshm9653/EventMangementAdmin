import { Routes } from '@angular/router';
import { AuthComponent } from './pages/auth/auth';
import { Dashboard } from './pages/dashboard/dashboard';
import { AdminDashboard } from './pages/admindashboard/admindashboard';
import { Profile } from './pages/profile/profile';
import { Alluser } from './pages/alluser/alluser';
import { Adminlayout } from './layouts/adminlayout/adminlayout';
import { Userlayout } from './layouts/userlayout/userlayout';

export const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  { path: 'auth', component: AuthComponent },
  // USER AREA – has sidebar
  {
    path: 'user',
    component: Userlayout, // ← this has sidebar
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'profile', component: Profile },
    ],
  },

  {
    path: 'admin',
    component: Adminlayout, // ← same sidebar but shows admin menu
    children: [
      { path: 'admindashboard', component: AdminDashboard },
      { path: 'alluser', component: Alluser },
      { path: 'profile', component: Profile }, // admin can also see profile
    ],
  },
  { path: '**', redirectTo: 'auth' },
];
