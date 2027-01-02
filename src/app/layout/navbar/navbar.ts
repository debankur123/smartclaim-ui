import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HasRole } from '../../core/directives/has-role';
import { CommonModule } from '@angular/common';
import { Auth } from '../../core/services/auth';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule, HasRole, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private router = inject(Router);
  auth = inject(Auth);
  async logout() {
    try {
      await firstValueFrom(this.auth.logout());
    } catch {}
    this.auth.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  get ClaimsMenuLabel(): string {
    if(this.auth.HasRole('Agent','Customer')) {
      return 'My Claims';
    }
    if(this.auth.HasRole('Auditor')){
      return 'Claim Audit';
    }
    return 'Claims';
  }
}
