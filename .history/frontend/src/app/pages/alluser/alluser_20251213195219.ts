import { Component, OnInit } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
@Component({
  selector: "app-alluser",
  imports: [CommonModule, FormsModule],
  templateUrl: "./alluser.html",
  styleUrl: "./alluser.css",
})
export class Alluser implements OnInit {
  users: any[] = [];
  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.http.get<any[]>("http://localhost:9090/api/admin/users").subscribe({
      next: (data) => (this.users = data),
      error: (err) => console.error("Error loading users", err),
    });
  }
}
