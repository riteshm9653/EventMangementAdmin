import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import {
  FontAwesomeModule,
  FaIconLibrary,
} from "@fortawesome/angular-fontawesome";
import {
  faTachometerAlt,
  faUsers,
  faUser,
  faSignOutAlt,
  faUserCircle,
} from "@fortawesome/free-solid-svg-icons";

@Component({
  selector: "app-admin-dashboard",
  standalone: true,
  imports: [CommonModule, FontAwesomeModule],
  templateUrl: "./admindashboard.html",
  styleUrls: ["./admindashboard.css"],
})
export class AdminDashboard implements OnInit {
  username: string = "";
  role: string = "";

  activeSection: string = "dashboard"; // default section
  users: any[] = [];

  constructor(
    private router: Router,
    private http: HttpClient,
    library: FaIconLibrary
  ) {
    // Register all FontAwesome icons used in this component
    library.addIcons(
      faTachometerAlt,
      faUsers,
      faUser,
      faSignOutAlt,
      faUserCircle
    );
  }

  ngOnInit() {
    this.username = localStorage.getItem("username") || "Admin";
    this.role = localStorage.getItem("role") || "ADMIN";

    // Redirect if not logged in
    if (!localStorage.getItem("loggedIn")) {
      this.router.navigate(["/auth"]);
    }
  }

  logout() {
    localStorage.removeItem("username");
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("role");
    this.router.navigate(["/auth"]);
  }

  showSection(section: string) {
    // Navigate based on section and role
    if (this.role === "ADMIN") {
      if (section === "dashboard") {
        this.router.navigate(["/admin/admindashboard"]);
      } else if (section === "users") {
        this.router.navigate(["/admin/alluser"]);
      } else if (section === "profile") {
        this.router.navigate(["/admin/profile"]);
      }
    } else if (this.role === "USER") {
      if (section === "dashboard") {
        this.router.navigate(["/user/dashboard"]);
      } else if (section === "profile") {
        this.router.navigate(["/user/profile"]);
      }
    }
  }

  loadUsers() {
    this.http.get<any[]>("http://localhost:9090/api/admin/users").subscribe({
      next: (data) => (this.users = data),
      error: (err) => console.error("Error loading users", err),
    });
  }
}
