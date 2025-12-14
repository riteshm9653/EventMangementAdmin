import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
})
export class Sidebar implements OnInit {
  isCollapsed: boolean = true;
  username: string = 'Guest';
  profession: string = 'User';
  role: string = 'user';

  userMenu: MenuItem[] = [
    { label: 'Dashboard', route: 'user/dashboard', icon: 'fa-solid fa-home' },
    { label: 'My Profile', route: 'user/profile', icon: 'fa-solid fa-user' },
  ];
  adminMenu: MenuItem[] = [
    { label: 'Admin Dashboard', route: 'admindashboard', icon: 'fa-solid fa-gauge-high' },
    { label: 'All Users', route: 'alluser', icon: 'fa-solid fa-users' },
    { label: 'My Profile', route: 'profile', icon: 'fa-solid fa-user' },
  ];

  menuItems: MenuItem[] = [];

  constructor(private toastr: ToastrService) {}
  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
  ngOnInit(): void {
    // Get data after login (you must set these in login!)
    this.username = localStorage.getItem('username') || 'Guest User';
    this.profession = localStorage.getItem('profession') || 'Member';
    const role = localStorage.getItem('role');

    this.role = role === 'ADMIN' ? 'admin' : 'user';
    this.menuItems = this.role === 'admin' ? this.adminMenu : this.userMenu;
  }

  logout() {
    localStorage.clear();
    this.toastr.success('You have been logged out!', 'Goodbye', { timeOut: 3000 });
    setTimeout(() => (window.location.href = '/auth'), 500);
  }
}
