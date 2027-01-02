import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Claims } from '../../../core/services/claims';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
import { HasRole } from '../../../core/directives/has-role';
import { ClaimHistoryModal } from '../claim-history-modal/claim-history-modal';
import { ClaimSelectModal } from '../claim-select-modal/claim-select-modal';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-claim-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    AgGridAngular,
    HasRole,
    ClaimSelectModal,
    ClaimHistoryModal,
  ],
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
  private route = inject(ActivatedRoute);
  public auth = inject(Auth);

  //History Modal
  showClaimSelectModal = false;
  showClaimHistoryModal = false;
  selectedHistoryClaim: any = null;

  OpenClaimHistorySelector() {
    this.showClaimSelectModal = true;
  }
  CloseClaimHistorySelector() {
    this.showClaimSelectModal = false;
  }
  OpenClaimHistory(claim: any) {
    this.showClaimHistoryModal = true;
    this.selectedHistoryClaim = claim;
  }
  OpenClaimHistoryFromRow(claim: any) {
    this.showClaimSelectModal = false;
    this.OpenClaimHistory(claim);
  }
  CloseClaimHistory() {
    this.showClaimHistoryModal = false;
    this.selectedHistoryClaim = null;
  }
  get CanReopen() {
    return this.auth.HasRole('Agent', 'Customer', 'Admin');
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.showMyApprovals =
        params.get('view') === 'approvals' && this.auth.HasRole('Officer', 'Manager', 'Admin');
    });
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
  // get searchFiltered() {
  //   let list = this.claimStore.claims();
  //   if (this.showMyApprovals) {
  //     const user = this.auth.currentUser();
  //     const scale = user?.scale || user?.ScaleCode;
  //     list = list.filter(
  //       (c: any) => (c.currentScale || c.CurrentScale) === scale && c.status === 'Verification',
  //     );
  //   }
  //   // ... then your existing search filter
  //   return list;
  // }
  get searchFiltered() {
    const all = this.claimStore.claims();
    if (!Array.isArray(all)) return [];

    let list = all;

    if (this.showMyApprovals) {
      const userScale = this.auth.CurrentScale;
      const actionableStatuses = ['Submitted', 'Reopened', 'Forwarded'];

      list = list.filter(
        (c: any) => c.currentScale === userScale && actionableStatuses.includes(c.status),
      );
    }

    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return list;

    return list.filter((c: any) =>
      [
        c.claimNumber,
        c.policyNumber,
        c.claimType,
        c.type,
        c.status,
        c.claimStatus,
        c.currentScale,
        c.customerName,
        c.policyHolderName,
        c.createdByEmail,
        c.agentEmail,
        c.claimAmount,
      ].some((value) =>String(value ?? '').toLowerCase().includes(term),
      ),
    );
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

  // Claim reopen
  showReopenModal = false;
  selectRejectedClaim: any = null;
  reOpenRemarks = '';
  reOpenFiles: File | null = null;
  reOpening = false;
  reOpenError = '';
  successMessage = '';

  rejectedColumnDefs: ColDef[] = [];

  buildRejectedColumnDefs(): ColDef[] {
    return [
      { field: 'claimNumber', headerName: 'Claim No', pinned: 'left', width: 230 },
      { field: 'policyNumber', headerName: 'Policy No', width: 190 },
      {
        field: 'claimedAmount',
        headerName: 'Amount',
        width: 130,
        valueFormatter: (p: any) => '₹' + Number(p.value || 0).toLocaleString('en-IN'),
      },
      {
        field: 'rejectedAt',
        headerName: 'Rejected Date',
        width: 150,
        valueFormatter: (p: any) => (p.value ? new Date(p.value).toLocaleDateString('en-IN') : '-'),
      },
      { field: 'rejectedBy', headerName: 'Rejected By', width: 160 },
      {
        field: 'rejectReason',
        headerName: 'Reject Reason',
        flex: 1,
        minWidth: 220,
        wrapText: true,
        autoHeight: true,
      },
      {
        colId: 'actions',
        headerName: 'Action',
        width: 170,
        sortable: false,
        filter: false,
        cellRenderer: () => `
          <div class="d-flex align-items-center gap-2 h-100">
            ${
              this.CanReopen
                ? `
              <button type="button" data-action="reopen"
                style="padding:3px 10px;font-size:12px;font-weight:500;border-radius:6px;border:1px solid #1e3a5f;background:#1e3a5f;color:#fff;cursor:pointer;">
                Reopen
              </button>`
                : ''
            }
            <button type="button" data-action="view"
              style="padding:3px 10px;font-size:12px;font-weight:500;border-radius:6px;border:1px solid #d0d7de;background:#fff;color:#334155;cursor:pointer;">
              View
            </button>
          </div>`,
      },
    ];
  }

  get RejectedCount() {
    return this.claimStore.claims().filter((c: any) => c.status === 'Rejected').length;
  }

  OpenRejectedClaimsModal() {
    this.rejectedColumnDefs = this.buildRejectedColumnDefs();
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
    const button = (event.event.target as HTMLElement).closest('button');
    if (!button) return;
    const action = button.getAttribute('data-action');
    const claim = event.data;
    if (action === 'reopen') {
      this.OpenClaimReopenDialog(claim);
    } else if (action === 'view') {
      this.router.navigate(['/claims', claim.id ?? claim.Id]);
    }
  }

  ViewRejected(claim: any) {
    this.CloseRejectedClaimsModal();
    this.router.navigate(['/claims-details', claim.id ?? claim.Id]);
  }
  ResubmitRejected(claim: any) {
    this.CloseRejectedClaimsModal();
    // Change /new-fnol to your actual FNOL route from app.routes.ts
    this.router.navigate(['/new-fnol'], { queryParams: { resubmitFrom: claim.id ?? claim.Id } });
  }
  OnRejectedGridReady(event: GridReadyEvent) {
    this.rejectedGridApi = event.api;
  }

  get CanSubmitReopen() {
    return (
      !!this.selectRejectedClaim &&
      !!this.reOpenFiles &&
      this.reOpenRemarks.trim().length >= 10 &&
      !this.reOpening
    );
  }

  OpenClaimReopenDialog(claim: any) {
    this.reOpenError = '';
    this.successMessage = '';
    this.selectRejectedClaim = claim;
    this.reOpenRemarks = '';
    this.reOpenFiles = null;
    this.showReopenModal = true;
  }

  CloseClaimReopenDialog() {
    if (this.reOpening) return;
    this.showReopenModal = false;
    this.selectRejectedClaim = null;
    this.reOpenRemarks = '';
    this.reOpenFiles = null;
    this.reOpenError = '';
    this.successMessage = '';
  }

  ReopenClaimFileSelected(event: any) {
    const file = event.target.files[0] as File | undefined;
    if (!file) {
      this.reOpenFiles = null;
      return;
    }

    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.csv', '.xls'];
    const extension = '.' + (file.name.split('.').pop()?.toLowerCase() ?? '');
    if (!allowedExtensions.includes(extension)) {
      this.reOpenError = 'Invalid file type. Only PDF, JPG, PNG, CSV, and XLS files are allowed.';
      this.reOpenFiles = null;
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.reOpenError = 'File size exceeds 5MB limit.';
      this.reOpenFiles = null;
      event.target.value = '';
      return;
    }

    this.reOpenFiles = file;
    this.reOpenError = '';
  }

  SubmitReopenClaim() {
    if (!this.CanSubmitReopen) {
      this.reOpenError = 'Please fill all required fields correctly.';
      return;
    }
    const claimId = this.selectRejectedClaim?.id;
    const claimNumber = this.selectRejectedClaim?.claimNumber;
    if (!claimId) {
      this.reOpenError = 'Invalid claim selected.';
      return;
    }
    const formData = new FormData();
    formData.append('id', claimId.toString());
    formData.append('remarks', this.reOpenRemarks.trim());
    formData.append('document', this.reOpenFiles!);
    this.reOpening = true;
    this.reOpenError = '';

    this.claimsService.ReOpenClaims(formData).subscribe({
      next: () => {
        this.reOpening = false;
        this.CloseClaimReopenDialog();
        this.successMessage = `Claim ${claimNumber} reopened and sent back for review.`;
        setTimeout(() => (this.successMessage = ''), 5000);
        this.LoadRejectedCount();
        this.claimStore.LoadClaims();
      },
      error: (err: any) => {
        this.reOpening = false;
        this.reOpenError = err?.error?.message || 'Unable to reopen claim. Please try again.';
      },
    });
  }
}
