import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  features = [
    {
      icon: 'add_circle',
      title: 'Create',
      description: 'Add new records to your database with ease'
    },
    {
      icon: 'list',
      title: 'Read',
      description: 'View and browse all your stored data'
    },
    {
      icon: 'edit',
      title: 'Update',
      description: 'Modify existing records and keep data current'
    },
    {
      icon: 'delete',
      title: 'Delete',
      description: 'Remove records no longer needed'
    }
  ];
}
