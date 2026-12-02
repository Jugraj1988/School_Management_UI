
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationMenu } from '../../models/navigation-menu.model';
import { NavigationMenuService } from '../../core/services/navigation-menu.service';

@Component({
  selector: 'app-school-admin-layout',
  standalone: false,
  templateUrl: './school-admin-layout.html',
  styleUrl: './school-admin-layout.css'
})
export class SchoolAdminLayout implements OnInit {

  menus: NavigationMenu[] = [];

  loading = false;
  errorMessage = '';

  expandedMenus: number[] = [];

  // Mobile sidebar state
  isSidebarExpanded = false;

  constructor(
    private navigationMenuService: NavigationMenuService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMenus();
  }

  // Load navigation menus
  loadMenus(): void {
    this.loading = true;
    this.errorMessage = '';

    this.navigationMenuService.getMyMenu().subscribe({
      next: (response) => {
        this.menus = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading navigation menu:', error);

        this.errorMessage = 'Unable to load navigation menu.';
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // Expand or collapse a parent menu
  toggleMenu(menuId: number): void {
    if (this.expandedMenus.includes(menuId)) {
      this.expandedMenus = this.expandedMenus.filter(
        id => id !== menuId
      );
    } else {
      this.expandedMenus.push(menuId);
    }
  }

  // Check whether a parent menu is expanded
  isExpanded(menuId: number): boolean {
    return this.expandedMenus.includes(menuId);
  }

  // Track menu items
  trackByMenuId(index: number, menu: NavigationMenu): number {
    return menu.navigationMenuId;
  }

  // Expand or collapse sidebar
  toggleSidebar(): void {
    this.isSidebarExpanded = !this.isSidebarExpanded;
  }

  // Logout
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('roleId');
    localStorage.removeItem('email');
    localStorage.removeItem('address');
    localStorage.removeItem('phone');
    localStorage.removeItem('userName');

    this.router.navigate(['/login']);
  }
}
