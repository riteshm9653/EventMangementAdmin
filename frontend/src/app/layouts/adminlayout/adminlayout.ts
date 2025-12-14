import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Sidebar } from '../../pages/sidebar/sidebar';

@Component({
  selector: 'app-adminlayout',
  imports: [RouterModule, Sidebar],
  templateUrl: './adminlayout.html',
  styleUrl: './adminlayout.css',
})
export class Adminlayout {
  isCollapsed: boolean = true;
}
