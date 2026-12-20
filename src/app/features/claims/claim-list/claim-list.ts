import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Claims } from '../../../core/services/claims';
import { Router, RouterModule } from '@angular/router';
import { ClaimStore } from '../../../core/store/claim.store';
import { Auth } from '../../../core/services/auth';
import {
  AllCommunityModule,
  ColDef,
  GridApi,
  GridReadyEvent,
  ModuleRegistry,
  themeQuartz,
} from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-claim-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule,AgGridAngular],
  templateUrl: './claim-list.html',
  styleUrl: './claim-list.css',
})
export class ClaimList implements OnInit {
  Claims: any[] = [];
  filteredClaims: any[] = [];
  dashboardData: any = {};
  showMyApprovals = false;

  searchTerm = '';
  pageSize = 10;
  currentPage = 1;

  private claimsService = inject(Claims);
  public claimStore = inject(ClaimStore);
  private router = inject(Router);

  public auth = inject(Auth);

  ngOnInit(): void {
    this.claimStore.LoadClaims();
    this.LoadRejectedCount();
    this.claimStore.FetchDashboardClaimDetails();
    setTimeout(() => {
      console.log('Claims from store:', this.claimStore.claims());
    }, 2000);
  }

  LoadClaims() {
    this.claimsService.FetchDashboardData().subscribe({
      next: (res: any) => (this.dashboardData = res),
    });
  }

  GetClaims() {
    this.claimsService.GetClaims().subscribe({
      next: (res: any[]) => {
        this.Claims = res;
        this.filteredClaims = res;
      },
    });
  }

  

  // get searchFiltered() {
  //   const all = this.claimStore.claims();
  //   if (!Array.isArray(all)) return [];
  //   if (!this.searchTerm) return all;

  //   const term = this.searchTerm.toLowerCase();
  //   return all.filter(
  //     (c: any) =>
  //       c.claimNumber?.toLowerCase().includes(term) || c.policyNumber?.toLowerCase().includes(term),
  //   );
  // }

  get pagedClaims() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.searchFiltered.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.searchFiltered.length / this.pageSize) || 1;
  }

  onSearch() {
    this.currentPage = 1;
  }

  // In your pagedClaims / searchFiltered getter, first filter:
  get searchFiltered() {
    let list = this.claimStore.claims();
    if (this.showMyApprovals) {
      const user = this.auth.currentUser();
      const scale = user?.scale || user?.ScaleCode;
      list = list.filter(
        (c: any) => (c.currentScale || c.CurrentScale) === scale && c.status === 'Verification',
      );
    }
    // ... then your existing search filter
    return list;
  }

  // Rejected Claims part
  theme = themeQuartz;
  showRejectedModal = false;
  loadingRejectedClaims = false;
  rejectedCount = 0;
  rejectedClaims: any[] = [];
  rejectedSearchTerm = '';
  private rejectedGridApi?: GridApi;

  defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
  };

  rejectedColumnDefs: ColDef[] = [
  { field: 'claimNumber', headerName: 'Claim No', pinned: 'left', width: 230 },
  { field: 'policyNumber', headerName: 'Policy No', width: 190 },
  {
    field: 'claimedAmount', headerName: 'Amount', width: 130,
    valueFormatter: (p: any) => '₹' + Number(p.value || 0).toLocaleString('en-IN')
  },
  {
    field: 'rejectedAt', headerName: 'Rejected Date', width: 150,
    valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('en-IN') : '-'
  },
  { field: 'rejectedBy', headerName: 'Rejected By', width: 160 },
  { field: 'rejectReason', headerName: 'Reject Reason', flex: 1, minWidth: 220, wrapText: true, autoHeight: true },
  {
    colId: 'actions',
    headerName: 'Action',
    width: 170,
    sortable: false,
    filter: false,
    cellRenderer: () => `
      <div class="d-flex align-items-center gap-2 h-100">
        <button
          type="button"
          data-action="reopen"
          style="padding: 3px 10px; font-size: 12px; font-weight: 500; line-height: 1.4; border-radius: 6px; border: 1px solid #1e3a5f; background: #1e3a5f; color: #fff; cursor: pointer;">
          Reopen
        </button>
        <button
          type="button"
          data-action="view"
          style="padding: 3px 10px; font-size: 12px; font-weight: 500; line-height: 1.4; border-radius: 6px; border: 1px solid #d0d7de; background: #fff; color: #334155; cursor: pointer;">
          View
        </button>
      </div>`
}
];

  get RejectedCount() {
    return this.claimStore.claims().filter((c: any) => c.status === 'Rejected').length;
  }

  OpenRejectedClaimsModal() {
    this.showRejectedModal = true;
    this.loadingRejectedClaims = true;
    this.rejectedSearchTerm = '';
    this.claimsService.GetRejectedClaims().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : (res?.rejectedClaims ?? []);
        this.rejectedClaims = [...list];
        this.rejectedCount = this.rejectedClaims.length;
        this.loadingRejectedClaims = false;
      },
      error: (err) => {
        console.error('Error fetching rejected claims:', err);
        this.rejectedClaims = [];
        this.loadingRejectedClaims = false;
      },
    });
  }

  LoadRejectedCount() {
  this.claimsService.GetRejectedClaims().subscribe({
    next: (res: any) => {
      const list = Array.isArray(res) ? res : (res?.rejectedClaims ?? []);
      this.rejectedClaims = [...list];
      this.rejectedCount = this.rejectedClaims.length;
    },
    error: () => {
      this.rejectedCount = 0;
    },
  });
}

  CloseRejectedClaimsModal() {
    this.showRejectedModal = false;
  }

  OnRejectedSearch() {
    if (this.rejectedGridApi) {
      this.rejectedGridApi.setGridOption('quickFilterText', this.rejectedSearchTerm);
    }
  }

  OnRejectedCellClicked(event: any) {
    const action = (event.event.target as HTMLElement).dataset['action'];
    if (action === 'view') {
      this.ViewRejected(event.data);
    }
    if (action === 'resubmit') {
      this.ResubmitRejected(event.data);
    }
  }

  ViewRejected(c: any) {
    this.CloseRejectedClaimsModal();
    this.router.navigate(['/claims-details', c.id]);
  }
  ResubmitRejected(c: any) {
    this.CloseRejectedClaimsModal();
    // Change /new-fnol to your actual FNOL route from app.routes.ts
    this.router.navigate(['/new-fnol'], { queryParams: { resubmitFrom: c.id } });
  }
  OnRejectedGridReady(event : GridReadyEvent) {
    this.rejectedGridApi = event.api;
  }
}
