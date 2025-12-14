import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  faTachometerAlt,
  faUsers,
  faUser,
  faSignOutAlt,
  faUserCircle,
} from '@fortawesome/free-solid-svg-icons';
import { ToastrService } from 'ngx-toastr';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { UserProfile } from '../../services/api.models';
import { finalize } from 'rxjs/operators';
import { Toast } from 'ngx-toastr';

@Component({
  selector: 'app-alluser',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './alluser.html',
  styleUrls: ['./alluser.css'],
})
export class Alluser implements OnInit {
  username: string = '';
  role: string = '';

  users: UserProfile[] = [];
  isLoading: boolean = false;
  showModal: boolean = false;
  selectedUser?: UserProfile;

  constructor(
    private router: Router,
    private adminService: AdminService,
    private authService: AuthService,
    private toastr: ToastrService,
    library: FaIconLibrary
  ) {
    // Register all FontAwesome icons used in this component
    library.addIcons(faTachometerAlt, faUsers, faUser, faSignOutAlt, faUserCircle);
  }
  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    this.username = currentUser.username || 'Admin';
    this.role = currentUser.role || 'ADMIN';

    // Redirect if not logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/auth']);
      return;
    }

    this.loadUsers();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }

  loadUsers() {
    // this.isLoading = true;
    this.toastr.info('Loading users, please wait...', 'Loading');
    this.adminService
      .getAllUsers()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (data) => {
          console.log('Users loaded:', data);
          this.users = data;
          if (data.length > 0) {
            this.toastr.success('Users loaded successfully');
            console.log('Total users loaded:', data.length);
          } else {
            this.toastr.info('No users found');
          }
        },
        error: (err) => {
          console.error('Error loading users:', err);
          alert('Failed to load users: ' + (err.message || 'Server error'));
          this.isLoading = false;
        },
      });
  }

  trackById(_index: number, item: UserProfile) {
    return item.id;
  }

  // Toggle active status with backend call
  toggleActive(user: UserProfile) {
    if (!user.id) return;

    const newStatus = !user.active;
    this.adminService.updateUserStatus(user.id, newStatus).subscribe({
      next: (updated) => {
        console.log('User status updated:', updated);
        user.active = newStatus;
      },
      error: (err) => {
        console.error('Error updating user status:', err);
        alert('Failed to update user status');
      },
    });
  }

  // View user details
  viewUser(user: UserProfile) {
    this.selectedUser = user;
    this.showModal = true;
  }

  // Close details modal
  closeModal() {
    this.showModal = false;
    this.selectedUser = undefined;
  }

  // Delete user with backend call
  deleteUser(userId: number | undefined) {
    if (!userId) return;

    if (confirm('Are you sure you want to delete this user?')) {
      this.adminService.deleteUser(userId).subscribe({
        next: () => {
          console.log('User deleted successfully');
          // Filter by id (not userId) since we delete by id
          this.users = this.users.filter((u) => u.id !== userId);
          alert('User deleted successfully');
        },
        error: (err) => {
          console.error('Error deleting user:', err);
          alert('Failed to delete user');
        },
      });
    }
  }
}
