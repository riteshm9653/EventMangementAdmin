import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  faTachometerAlt,
  faUsers,
  faUser,
  faSignOutAlt,
  faUserCircle,
} from '@fortawesome/free-solid-svg-icons';

import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { UserProfile } from '../../services/api.models';

@Component({
  selector: 'app-alluser',
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './alluser.html',
  styleUrl: './alluser.css',
})
export class Alluser implements OnInit {
  username: string = '';
  role: string = '';

  users: UserProfile[] = [];
  isLoading: boolean = false;
  
  constructor(
    private router: Router, 
    private adminService: AdminService,
    private authService: AuthService,
    library: FaIconLibrary
  ) {
    // Register all FontAwesome icons used in this component
    library.addIcons(faTachometerAlt, faUsers, faUser, faSignOutAlt, faUserCircle);
  }
  ngOnInit() {
    this.username = localStorage.getItem('username') || 'Admin';
    this.role = localStorage.getItem('role') || 'ADMIN';

    // Redirect if not logged in
    if (!localStorage.getItem('loggedIn')) {
      this.router.navigate(['/auth']);
    }
    this.loadUsers();
  }

  logout() {
    localStorage.removeItem('username');
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('role');
    this.router.navigate(['/auth']);
  }

  loadUsers() {
    this.http.get<any[]>('http://localhost:9090/api/admin/users').subscribe({
      next: (data) => (this.users = data),
      error: (err) => console.error('Error loading users', err),
    });
  }

  // Toggle active status locally (no backend integration yet)
  toggleActive(user: any) {
    user.active = !user.active;
  }

  // Simple view: alert or console the user details (frontend-only)
  viewUser(user: any) {
    console.table(user);
    alert(
      `User: ${user.first_name} ${user.last_name}\nUsername: ${user.username}\nRole: ${user.role}`
    );
  }

  // Delete in UI only: remove from local array (no backend call)
  deleteUser(userId: any) {
    this.users = this.users.filter((u) => u.user_id !== userId);
  }
}
