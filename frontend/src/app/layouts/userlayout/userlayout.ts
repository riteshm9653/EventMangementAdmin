import { Component } from '@angular/core';
import { Sidebar } from '../../pages/sidebar/sidebar';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-userlayout',
  imports: [RouterModule, Sidebar],
  templateUrl: './userlayout.html',
  styleUrl: './userlayout.css',
})
export class Userlayout {
  isCollapsed: boolean = true;
}
