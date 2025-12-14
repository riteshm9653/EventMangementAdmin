import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faUserCircle, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FontAwesomeModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  username: string = '';
  role : String =' ';

  constructor(private router: Router, library: FaIconLibrary) {
    library.addIcons(faUserCircle, faSignOutAlt);
  }

  ngOnInit() {
    this.username = localStorage.getItem('username') || 'USER';

    this.role = localStorage.getItem('role') || 'USER';

    // Redirect if not logged in
    if (!localStorage.getItem('loggedIn')) {
      this.router.navigate(['/auth']);
    }
  }

  logout() {
    localStorage.removeItem('username');
    localStorage.removeItem('loggedIn');
    this.router.navigate(['/auth']);
  }
}
